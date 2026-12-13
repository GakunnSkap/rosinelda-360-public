import {addDays} from './waste-math';
import { publicDemo } from '../auth/demo';
import { query,write,type Database } from '../db';
import { checkoutSchema,voidSchema } from '../validation';
import { AppError,assertActor,audit,localDay,now,uid,type Actor } from './common';
import { priceCart,storeQuote,cartKey,fingerprint,type Quote,type Recipe } from './pricing';
export { totals } from './pricing';
export type PaymentResult={saleId:string;attemptId:string;status:'approved'|'rejected';invoiceId:string|null;invoiceNumber:number|null;totalCents:number;changeCents:number;reason:string|null};
export type RequoteResult={status:'requote';previous:Quote;quote:Quote;affectedProducts:string[];reasons:string[]};
export type CheckoutResult=PaymentResult|RequoteResult;
export async function checkout(db:Database,actor:Actor,raw:unknown):Promise<CheckoutResult>{
 const input=checkoutSchema.parse(raw);if(publicDemo()){input.customer='Consumidor final';if(input.payment.method==='transfer')input.payment.reference='DEMO';}const cart={items:input.items,discountCents:input.discountCents,customer:input.customer};
 const requestHash=fingerprint({...input,items:[...input.items].sort((a,b)=>a.variantId.localeCompare(b.variantId))});
 return write(db,async tx=>{
  await assertActor(tx,actor);
  const prior=(await query(tx,'SELECT * FROM checkout_requests WHERE key=?',[input.idempotencyKey])).rows[0];
  if(prior){if(prior.user_id!==actor.id||prior.request_hash!==requestHash)throw new AppError(409,'Clave de idempotencia utilizada con otra solicitud');return JSON.parse(String(prior.result)) as CheckoutResult;}
  if((await query(tx,'SELECT id FROM payment_attempts WHERE idempotency_key=?',[input.idempotencyKey])).rows.length)throw new AppError(409,'Intento anterior ya registrado');
  const finish=async<T extends CheckoutResult>(result:T)=>{await query(tx,'INSERT INTO checkout_requests(key,user_id,request_hash,result,created_at) VALUES(?,?,?,?,?)',[input.idempotencyKey,actor.id,requestHash,JSON.stringify(result),now()]);return result;};
  const saved=(await query(tx,'SELECT * FROM sale_quotes WHERE id=? AND user_id=?',[input.quoteId,actor.id])).rows[0];
  if(!saved)throw new AppError(422,'Solicite una cotización válida antes de cobrar');
  const previous=JSON.parse(String(saved.snapshot)) as Quote;
  const current=await priceCart(tx,cart);
  if(saved.cart_key!==cartKey(cart)||saved.fingerprint!==fingerprint(current)||Number(saved.expires_at)<Date.now()){
   const quote=await storeQuote(tx,actor,cart,current);
   const affectedProducts=quote.lines.filter(l=>!previous.lines.some(p=>p.variantId===l.variantId&&p.quantity===l.quantity&&p.unitPriceCents===l.unitPriceCents&&p.productName===l.productName&&p.variantName===l.variantName&&fingerprint(p.recipe)===fingerprint(l.recipe))).map(l=>l.productName);
   const reasons=[...(previous.taxBps!==quote.taxBps?['Cambió el IVA']:[]),...(previous.discount!==quote.discount?['Cambió el descuento']:[]),...(previous.promotionFingerprint!==quote.promotionFingerprint?['Cambió la información de promociones']:[]),...(Number(saved.expires_at)<Date.now()?['Cotización vencida']:[])];
   for(const l of previous.lines)if(!quote.lines.some(n=>n.variantId===l.variantId))affectedProducts.push(l.productName);
   if(affectedProducts.length)reasons.push('Cambió la información de los productos');
   if(!affectedProducts.length&&reasons.length)affectedProducts.push(...quote.lines.map(l=>l.productName));
   if(saved.cart_key!==cartKey(cart)&&!reasons.length)reasons.push('Cambió el contenido de la venta');
   return finish({status:'requote',previous,quote,affectedProducts,reasons});
  }
  let saleId=input.saleId;
  if(saleId){const sale=(await query(tx,'SELECT * FROM sales WHERE id=?',[saleId])).rows[0];if(!sale||sale.user_id!==actor.id)throw new AppError(404,'Venta no encontrada');if(sale.status!=='pending')throw new AppError(409,'La venta ya está cerrada');await query(tx,'DELETE FROM sale_items WHERE sale_id=?',[saleId]);
   await query(tx,'UPDATE sales SET cart_key=?,customer=?,subtotal_cents=?,discount_cents=?,tax_bps=?,tax_cents=?,total_cents=? WHERE id=?',[cartKey(cart),input.customer,current.subtotal,current.discount,current.taxBps,current.tax,current.total,saleId]);
  }else{saleId=uid();await query(tx,'INSERT INTO sales(id,user_id,status,cart_key,customer,subtotal_cents,discount_cents,tax_bps,tax_cents,total_cents,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',[saleId,actor.id,'pending',cartKey(cart),input.customer,current.subtotal,current.discount,current.taxBps,current.tax,current.total,now()]);}
  for(const line of current.lines)await query(tx,'INSERT INTO sale_items(id,sale_id,variant_id,product_name,variant_name,quantity,unit_price_cents,recipe_snapshot) VALUES(?,?,?,?,?,?,?,?)',[uid(),saleId,line.variantId,line.productName,line.variantName,line.quantity,line.unitPriceCents,JSON.stringify(line.recipe)]);
  const sale=(await query(tx,'SELECT * FROM sales WHERE id=?',[saleId])).rows[0];
  const total=Number(sale.total_cents),payment=input.payment;
  let reason:string|null=payment.method==='card' && payment.result==='rejected'?'Tarjeta rechazada (simulación)':payment.method==='cash' && payment.tenderedCents<total?'Efectivo insuficiente':null;
  const saleItems=(await query(tx,'SELECT * FROM sale_items WHERE sale_id=? ORDER BY variant_id',[saleId])).rows;
  const required=new Map<string,number>();
  for(const item of saleItems)for(const r of JSON.parse(String(item.recipe_snapshot)) as Recipe[])required.set(r.ingredientId,(required.get(r.ingredientId)||0)+r.units*Number(item.quantity));
  if(!reason)for(const [id,units] of required) {
   const stock=await query(tx,'SELECT COALESCE(SUM(remaining_units),0) available FROM inventory_batches WHERE ingredient_id=? AND expires_on>=?',[id,localDay()]);
   if(Number(stock.rows[0].available)<units) {reason='Stock insuficiente o vencido';break;}
  }
  const attemptId=uid(),status=reason?'rejected':'approved',change=payment.method==='cash' && !reason?payment.tenderedCents-total:0;
  await query(tx,'INSERT INTO payment_attempts(id,sale_id,idempotency_key,request_hash,method,status,amount_cents,tendered_cents,change_cents,reference,reason,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',[attemptId,saleId,input.idempotencyKey,requestHash,payment.method,status,total,payment.method==='cash'?payment.tenderedCents:null,change,payment.method==='transfer'?payment.reference:null,reason,now()]);
  if(reason) {await audit(tx,actor,'payment.rejected',saleId,{attemptId,reason});return finish({saleId,attemptId,status,invoiceId:null,invoiceNumber:null,totalCents:total,changeCents:0,reason});}
  // Reserve promotional quotas only after payment/stock validation, inside the same write transaction.
  for(const item of saleItems){const line=current.lines.find(l=>l.variantId===item.variant_id);if(!line?.promotionId)continue;
   const used=await query(tx,`UPDATE commercial_promotions SET used_units=used_units+? WHERE id=? AND status='approved' AND starts_on<=? AND ends_on>=? AND (unit_limit IS NULL OR used_units+?<=unit_limit)`,[item.quantity,line.promotionId,localDay(),localDay(),item.quantity]);if(used.rowsAffected!==1)throw new AppError(409,'Cupo promocional modificado; solicite nueva cotización');
   await query(tx,'INSERT INTO promotion_redemptions(sale_item_id,promotion_id,quantity,normal_price_cents,effective_price_cents,estimated_cost_cents,created_at) VALUES(?,?,?,?,?,?,?)',[item.id,line.promotionId,item.quantity,line.normalUnitPriceCents!,line.unitPriceCents,line.promotionCostCents!,now()]);
  }
  for(const item of saleItems)for(const r of JSON.parse(String(item.recipe_snapshot)) as Recipe[]) {
   let remaining=r.units*Number(item.quantity);
   const batches=await query(tx,'SELECT * FROM inventory_batches WHERE ingredient_id=? AND expires_on>=? AND remaining_units>0 ORDER BY expires_on,id',[r.ingredientId,localDay()]);
   for(const b of batches.rows) {
    const used=Math.min(remaining,Number(b.remaining_units));if(!used)continue;
    const changed=await query(tx,'UPDATE inventory_batches SET remaining_units=remaining_units-? WHERE id=? AND remaining_units>=?',[used,b.id,used]);
    if(changed.rowsAffected!==1)throw new AppError(409,'Stock modificado; reintente');
    const movementId=uid();await query(tx,'INSERT INTO inventory_movements(id,batch_id,sale_item_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',[movementId,b.id,item.id,'sale',-used,b.unit_cost_cents,r.name,r.unit,'Venta interna',actor.id,now()]);
    const promoted=current.lines.find(l=>l.variantId===item.variant_id);if(promoted?.promotionId)await query(tx,'INSERT INTO zero_waste_allocations(movement_id,promotion_id,at_risk,expiry_snapshot) VALUES(?,?,?,?)',[movementId,promoted.promotionId,String(b.expires_on)<=addDays(localDay(),promoted.riskWindowDays??7)?1:0,b.expires_on]);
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
  return finish({saleId,attemptId,status:'approved',invoiceId,invoiceNumber,totalCents:total,changeCents:change,reason:null});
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
  const redemptions=(await query(tx,'SELECT r.promotion_id,r.quantity FROM promotion_redemptions r JOIN sale_items si ON si.id=r.sale_item_id WHERE si.sale_id=?',[inv.sale_id])).rows;
  for(const r of redemptions){const restored=await query(tx,'UPDATE commercial_promotions SET used_units=used_units-? WHERE id=? AND used_units>=?',[r.quantity,r.promotion_id,r.quantity]);if(restored.rowsAffected!==1)throw new AppError(409,'Inconsistencia de cupo; no se anuló la operación');}
  await query(tx,"UPDATE invoices SET status='void',void_key=?,void_reason=?,voided_at=?,voided_by=? WHERE id=? AND status='issued'",[input.idempotencyKey,input.reason,now(),actor.id,invoiceId]);
  await query(tx,"UPDATE sales SET status='void' WHERE id=?",[inv.sale_id]);
  await audit(tx,actor,'invoice.void',invoiceId,{reason:input.reason});return {invoiceId,status:'void' as const};
 });
}
