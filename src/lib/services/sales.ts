import { createHash } from 'node:crypto';
import { query,write,type Database,type SqlExecutor } from '../db';
import { checkoutSchema,voidSchema } from '../validation';
import { AppError,assertActor,audit,localDay,now,uid,type Actor } from './common';
type Recipe={ingredientId:string;name:string;unit:string;units:number};
export function totals(subtotal:number,discount:number,taxBps:number) {
 if(![subtotal,discount,taxBps].every(Number.isSafeInteger) || subtotal<0 || discount<0 || discount>subtotal || taxBps<0 || taxBps>10000) throw new AppError(422,'Importes inválidos');
 const taxable=subtotal-discount;const tax=Math.floor((taxable*taxBps+5000)/10000);const total=taxable+tax;
 if(!Number.isSafeInteger(total)||total>2147483647) throw new AppError(422,'Total fuera de rango');
 return {subtotal,discount,taxBps,tax,total};
}
function hash(value:unknown){return createHash('sha256').update(JSON.stringify(value)).digest('hex');}
export type PaymentResult={saleId:string;attemptId:string;status:'approved'|'rejected';invoiceId:string|null;invoiceNumber:number|null;totalCents:number;changeCents:number;reason:string|null};
async function priorResult(tx:SqlExecutor,key:string,requestHash:string,actor:Actor):Promise<PaymentResult|null> {
 const r=await query(tx,`SELECT p.*,s.user_id,i.id invoice_id,i.number invoice_number FROM payment_attempts p JOIN sales s ON s.id=p.sale_id LEFT JOIN invoices i ON i.payment_id=p.id WHERE p.idempotency_key=?`,[key]);
 const row=r.rows[0];if(!row)return null;
 if(row.request_hash!==requestHash || row.user_id!==actor.id)throw new AppError(409,'Clave de idempotencia utilizada con otra solicitud');
 return {saleId:String(row.sale_id),attemptId:String(row.id),status:row.status as PaymentResult['status'],invoiceId:row.invoice_id?String(row.invoice_id):null,invoiceNumber:row.invoice_number?Number(row.invoice_number):null,totalCents:Number(row.amount_cents),changeCents:Number(row.change_cents||0),reason:row.reason?String(row.reason):null};
}
export async function checkout(db:Database,actor:Actor,raw:unknown):Promise<PaymentResult> {
 const input=checkoutSchema.parse(raw);
 const items=[...input.items].sort((a,b)=>a.variantId.localeCompare(b.variantId));
 const cartKey=hash({items,discount:input.discountCents,customer:input.customer});
 const requestHash=hash({...input,items});
 return write(db,async tx=>{
  await assertActor(tx,actor);
  const previous=await priorResult(tx,input.idempotencyKey,requestHash,actor);if(previous)return previous;
  let saleId=input.saleId;
  if(saleId) {
   const r=await query(tx,'SELECT * FROM sales WHERE id=?',[saleId]);const s=r.rows[0];
   if(!s || s.user_id!==actor.id)throw new AppError(404,'Venta no encontrada');
   if(s.status!=='pending')throw new AppError(409,'La venta ya está cerrada');
   if(s.cart_key!==cartKey)throw new AppError(409,'El carrito cambió; inicie otra venta');
  } else {
   saleId=uid();let subtotal=0;
   const snapshots=[];
   for(const item of items) {
    const r=await query(tx,`SELECT v.*,p.name product_name FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id=? AND v.active=1 AND p.active=1`,[item.variantId]);
    const v=r.rows[0];if(!v)throw new AppError(422,'Producto no disponible');
    const recipe=await query(tx,'SELECT r.ingredient_id ingredientId,i.name,i.unit,r.units FROM recipes r JOIN ingredients i ON i.id=r.ingredient_id WHERE r.variant_id=? ORDER BY r.ingredient_id',[item.variantId]);
    if(!recipe.rows.length)throw new AppError(422,'Producto sin receta; solicite revisión al administrador');
    snapshots.push({id:uid(),variantId:item.variantId,productName:String(v.product_name),variantName:String(v.name),quantity:item.quantity,unitPrice:Number(v.price_cents),recipe:JSON.stringify(recipe.rows)});
    subtotal+=Number(v.price_cents)*item.quantity;
   }
   const rate=await query(tx,"SELECT value FROM settings WHERE key='tax_bps'");
   if(!rate.rows[0])throw new AppError(503,'IVA no configurado');
   const t=totals(subtotal,input.discountCents,Number(rate.rows[0].value));
   await query(tx,'INSERT INTO sales(id,user_id,status,cart_key,customer,subtotal_cents,discount_cents,tax_bps,tax_cents,total_cents,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',[saleId,actor.id,'pending',cartKey,input.customer,t.subtotal,t.discount,t.taxBps,t.tax,t.total,now()]);
   for(const s of snapshots) await query(tx,'INSERT INTO sale_items(id,sale_id,variant_id,product_name,variant_name,quantity,unit_price_cents,recipe_snapshot) VALUES(?,?,?,?,?,?,?,?)',[s.id,saleId,s.variantId,s.productName,s.variantName,s.quantity,s.unitPrice,s.recipe]);
  }
  const sale=(await query(tx,'SELECT * FROM sales WHERE id=?',[saleId])).rows[0];
  const total=Number(sale.total_cents),payment=input.payment;
  let reason:string|null=payment.method==='card' && payment.result==='rejected'?'Tarjeta rechazada (simulación)':payment.method==='cash' && payment.tenderedCents<total?'Efectivo insuficiente':null;
  const saleItems=(await query(tx,'SELECT * FROM sale_items WHERE sale_id=? ORDER BY id',[saleId])).rows;
  const required=new Map<string,number>();
  for(const item of saleItems)for(const r of JSON.parse(String(item.recipe_snapshot)) as Recipe[])required.set(r.ingredientId,(required.get(r.ingredientId)||0)+r.units*Number(item.quantity));
  if(!reason)for(const [id,units] of required) {
   const stock=await query(tx,'SELECT COALESCE(SUM(remaining_units),0) available FROM inventory_batches WHERE ingredient_id=? AND expires_on>=?',[id,localDay()]);
   if(Number(stock.rows[0].available)<units) {reason='Stock insuficiente o vencido';break;}
  }
  const attemptId=uid(),status=reason?'rejected':'approved',change=payment.method==='cash' && !reason?payment.tenderedCents-total:0;
  await query(tx,'INSERT INTO payment_attempts(id,sale_id,idempotency_key,request_hash,method,status,amount_cents,tendered_cents,change_cents,reference,reason,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',[attemptId,saleId,input.idempotencyKey,requestHash,payment.method,status,total,payment.method==='cash'?payment.tenderedCents:null,change,payment.method==='transfer'?payment.reference:null,reason,now()]);
  if(reason) {await audit(tx,actor,'payment.rejected',saleId,{attemptId,reason});return {saleId,attemptId,status,invoiceId:null,invoiceNumber:null,totalCents:total,changeCents:0,reason};}
  for(const item of saleItems)for(const r of JSON.parse(String(item.recipe_snapshot)) as Recipe[]) {
   let remaining=r.units*Number(item.quantity);
   const batches=await query(tx,'SELECT * FROM inventory_batches WHERE ingredient_id=? AND expires_on>=? AND remaining_units>0 ORDER BY expires_on,id',[r.ingredientId,localDay()]);
   for(const b of batches.rows) {
    const used=Math.min(remaining,Number(b.remaining_units));if(!used)continue;
    const changed=await query(tx,'UPDATE inventory_batches SET remaining_units=remaining_units-? WHERE id=? AND remaining_units>=?',[used,b.id,used]);
    if(changed.rowsAffected!==1)throw new AppError(409,'Stock modificado; reintente');
    await query(tx,'INSERT INTO inventory_movements(id,batch_id,sale_item_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',[uid(),b.id,item.id,'sale',-used,b.unit_cost_cents,r.name,r.unit,'Venta interna',actor.id,now()]);
    remaining-=used;if(!remaining)break;
   }
   if(remaining)throw new AppError(409,'Stock insuficiente');
  }
  const seq=await query(tx,"SELECT next_number number FROM invoice_sequences WHERE id='internal'");
  await query(tx,"UPDATE invoice_sequences SET next_number=next_number+1 WHERE id='internal'");
  if(!seq.rows[0])throw new AppError(503,'Secuencia de factura no configurada');
  const invoiceNumber=Number(seq.rows[0].number),invoiceId=uid();
  await query(tx,'INSERT INTO invoices(id,sale_id,payment_id,number,status,issued_at) VALUES(?,?,?,?,?,?)',[invoiceId,saleId,attemptId,invoiceNumber,'issued',now()]);
  await query(tx,"UPDATE sales SET status='completed',completed_at=? WHERE id=? AND status='pending'",[now(),saleId]);
  await audit(tx,actor,'sale.completed',saleId,{invoiceId,invoiceNumber,attemptId});
  return {saleId,attemptId,status:'approved',invoiceId,invoiceNumber,totalCents:total,changeCents:change,reason:null};
 });
}
export async function voidInvoice(db:Database,actor:Actor,invoiceId:string,raw:unknown) {
 const input=voidSchema.parse(raw);
 return write(db,async tx=>{
  await assertActor(tx,actor,true);
  const inv=(await query(tx,'SELECT * FROM invoices WHERE id=?',[invoiceId])).rows[0];if(!inv)throw new AppError(404,'Factura no encontrada');
  if(inv.status==='void') {
   if(inv.void_key!==input.idempotencyKey || inv.void_reason!==input.reason || inv.voided_by!==actor.id)throw new AppError(409,'La factura ya está anulada');
   return {invoiceId,status:'void' as const};
  }
  if((await query(tx,'SELECT id FROM invoices WHERE void_key=?',[input.idempotencyKey])).rows.length)throw new AppError(409,'Clave ya utilizada');
  const movements=await query(tx,`SELECT m.* FROM inventory_movements m JOIN sale_items si ON si.id=m.sale_item_id WHERE si.sale_id=? AND m.kind='sale'`,[inv.sale_id]);
  for(const m of movements.rows) {
   const units=-Number(m.delta_units);
   await query(tx,'UPDATE inventory_batches SET remaining_units=remaining_units+? WHERE id=?',[units,m.batch_id]);
   await query(tx,'INSERT INTO inventory_movements(id,batch_id,sale_item_id,source_movement_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',[uid(),m.batch_id,m.sale_item_id,m.id,'restore',units,m.unit_cost_cents,m.ingredient_name,m.unit,input.reason,actor.id,now()]);
  }
  await query(tx,"UPDATE invoices SET status='void',void_key=?,void_reason=?,voided_at=?,voided_by=? WHERE id=? AND status='issued'",[input.idempotencyKey,input.reason,now(),actor.id,invoiceId]);
  await query(tx,"UPDATE sales SET status='void' WHERE id=?",[inv.sale_id]);
  await audit(tx,actor,'invoice.void',invoiceId,{reason:input.reason});return {invoiceId,status:'void' as const};
 });
}
