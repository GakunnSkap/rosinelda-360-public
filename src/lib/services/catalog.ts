import {pricingContext,chooseDeal} from './deals';
import { eq } from 'drizzle-orm';
import { products,categories,productVariants } from '../db/schema';
import { query,write,type Database } from '../db';
import { productSchema,intakeSchema,adjustmentSchema,recipeSchema,taxSchema,promotionSchema } from '../validation';
import { AppError,assertActor,audit,localDay,now,uid,type Actor } from './common';
export async function catalog(db:Database,includeInactive=false) {
 const entries=await db.orm.select({id:productVariants.id,productId:products.id,name:products.name,categoryId:categories.id,category:categories.name,variant:productVariants.name,priceCents:productVariants.priceCents,imageUrl:products.imageUrl,active:products.active,variantActive:productVariants.active}).from(productVariants).innerJoin(products,eq(products.id,productVariants.productId)).innerJoin(categories,eq(categories.id,products.categoryId));
 const allRecipes=(await query(db.client,'SELECT variant_id,ingredient_id,units FROM recipes')).rows;const ctx=await pricingContext(db.client);
 const stocks=(await query(db.client,'SELECT ingredient_id,SUM(remaining_units) units FROM inventory_batches WHERE expires_on>=? GROUP BY ingredient_id',[localDay()])).rows;
 return entries.filter(p=>includeInactive || (p.active&&p.variantActive)).map(p=>{const rs=allRecipes.filter(r=>r.variant_id===p.id);const deal=chooseDeal(ctx,p.id,p.priceCents,rs.map(r=>({ingredientId:String(r.ingredient_id),units:Number(r.units)})),1);return {...p,originalPriceCents:p.priceCents,effectivePriceCents:deal?.economics.priceCents??p.priceCents,priceCents:includeInactive?p.priceCents:(deal?.economics.priceCents??p.priceCents),promotionId:deal?.deal.id??null,promotionTitle:deal?.deal.title??null,promotionRemaining:deal?.deal.unit_limit===null?null:deal?deal.deal.unit_limit!-deal.deal.used_units:null,recipeReady:rs.length>0,available:rs.length>0&&rs.every(r=>Number(stocks.find(s=>s.ingredient_id===r.ingredient_id)?.units||0)>=Number(r.units))};});
}
export async function saveProduct(db:Database,actor:Actor,raw:unknown,id?:string) {
 const input=productSchema.parse(raw);
 return write(db,async tx=>{
  await assertActor(tx,actor,true);const productId=id || uid();
  if(id) {
   if(!input.variantId)throw new AppError(422,'Seleccione la variante exacta para editar');
   if(!(await query(tx,'SELECT id FROM product_variants WHERE id=? AND product_id=?',[input.variantId,id])).rows.length)throw new AppError(404,'Variante no encontrada');
   const r=await query(tx,'UPDATE products SET name=?,category_id=?,image_url=?,active=? WHERE id=?',[input.name,input.categoryId,input.imageUrl||null,input.active?1:0,id]);
   if(!r.rowsAffected)throw new AppError(404,'Producto no encontrado');
   await query(tx,'UPDATE product_variants SET name=?,price_cents=? WHERE product_id=? AND id=?',[input.variantName,input.priceCents,id,input.variantId]);
  } else {
   await query(tx,'INSERT INTO products(id,category_id,name,image_url,active) VALUES(?,?,?,?,?)',[productId,input.categoryId,input.name,input.imageUrl||null,input.active?1:0]);
   await query(tx,'INSERT INTO product_variants(id,product_id,name,price_cents,active) VALUES(?,?,?,?,1)',[uid(),productId,input.variantName,input.priceCents]);
  }
  await audit(tx,actor,id?'product.updated':'product.created',productId);return {id:productId};
 });
}
export async function deactivateProduct(db:Database,actor:Actor,id:string) {return write(db,async tx=>{await assertActor(tx,actor,true);const r=await query(tx,'UPDATE products SET active=0 WHERE id=?',[id]);if(!r.rowsAffected)throw new AppError(404,'Producto no encontrado');await audit(tx,actor,'product.deactivated',id);return {id};});}
export async function intake(db:Database,actor:Actor,raw:unknown) {
 const input=intakeSchema.parse(raw);if(input.expiresOn<localDay())throw new AppError(422,'No ingrese lotes vencidos');
 return write(db,async tx=>{
  await assertActor(tx,actor,true);const ingredient=(await query(tx,'SELECT * FROM ingredients WHERE id=?',[input.ingredientId])).rows[0];if(!ingredient)throw new AppError(404,'Insumo no encontrado');
  const id=uid();await query(tx,'INSERT INTO inventory_batches(id,ingredient_id,label,expires_on,remaining_units,unit_cost_cents) VALUES(?,?,?,?,?,?)',[id,input.ingredientId,input.label,input.expiresOn,input.units,input.unitCostCents]);
  await query(tx,'INSERT INTO inventory_movements(id,batch_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',[uid(),id,'intake',input.units,input.unitCostCents,ingredient.name,ingredient.unit,'Ingreso de lote',actor.id,now()]);
  await audit(tx,actor,'inventory.intake',id);return {id};
 });
}
export async function adjustStock(db:Database,actor:Actor,raw:unknown) {
 const input=adjustmentSchema.parse(raw);
 return write(db,async tx=>{
  await assertActor(tx,actor,true);
  const b=(await query(tx,'SELECT b.*,i.name,i.unit FROM inventory_batches b JOIN ingredients i ON i.id=b.ingredient_id WHERE b.id=?',[input.batchId])).rows[0];if(!b)throw new AppError(404,'Lote no encontrado');
  const r=await query(tx,'UPDATE inventory_batches SET remaining_units=remaining_units-? WHERE id=? AND remaining_units>=?',[input.units,input.batchId,input.units]);if(!r.rowsAffected)throw new AppError(409,'Stock insuficiente');
  await query(tx,'INSERT INTO inventory_movements(id,batch_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',[uid(),input.batchId,'adjustment',-input.units,b.unit_cost_cents,b.name,b.unit,input.reason,actor.id,now()]);
  await audit(tx,actor,'inventory.output',input.batchId,{units:input.units,reason:input.reason});return {id:input.batchId};
 });
}
export async function saveRecipe(db:Database,actor:Actor,raw:unknown) {
 const input=recipeSchema.parse(raw);return write(db,async tx=>{
  await assertActor(tx,actor,true);
  if(!(await query(tx,'SELECT id FROM product_variants WHERE id=?',[input.variantId])).rows.length)throw new AppError(404,'Variante no encontrada');
  await query(tx,'DELETE FROM recipes WHERE variant_id=?',[input.variantId]);
  for(const r of input.ingredients)await query(tx,'INSERT INTO recipes(id,variant_id,ingredient_id,units) VALUES(?,?,?,?)',[uid(),input.variantId,r.ingredientId,r.units]);
  await audit(tx,actor,'recipe.updated',input.variantId);return {id:input.variantId};
 });
}
export async function setTax(db:Database,actor:Actor,raw:unknown){const input=taxSchema.parse(raw);return write(db,async tx=>{await assertActor(tx,actor,true);await query(tx,"INSERT INTO settings(key,value) VALUES('tax_bps',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",[String(input.taxBps)]);await audit(tx,actor,'settings.tax','tax_bps',input);return input;});}
export async function savePromotion(db:Database,actor:Actor,raw:unknown,id:string=uid()){const input=promotionSchema.parse(raw);return write(db,async tx=>{await assertActor(tx,actor,true);await query(tx,'INSERT INTO promotions(id,title,description,active) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,description=excluded.description,active=excluded.active',[id,input.title,input.description,input.active?1:0]);await query(tx,'DELETE FROM promotion_products WHERE promotion_id=?',[id]);for(const product of new Set(input.productIds))await query(tx,'INSERT INTO promotion_products(id,promotion_id,product_id) VALUES(?,?,?)',[uid(),id,product]);await audit(tx,actor,'promotion.saved',id);return {id};});}
export async function stock(db:Database){return (await query(db.client,`SELECT i.*,COALESCE(SUM(CASE WHEN b.expires_on>=? THEN b.remaining_units ELSE 0 END),0) available_units FROM ingredients i LEFT JOIN inventory_batches b ON b.ingredient_id=i.id GROUP BY i.id ORDER BY i.name`,[localDay()])).rows;}
export async function dashboard(db:Database){
 const day=localDay();
 const totals=(await query(db.client,"SELECT COUNT(*) count,COALESCE(SUM(total_cents),0) total_cents FROM sales WHERE status='completed' AND substr(datetime(completed_at,'-5 hours'),1,10)=?",[day])).rows[0];
 const top=(await query(db.client,"SELECT si.product_name,SUM(si.quantity) quantity FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE s.status='completed' AND substr(datetime(s.completed_at,'-5 hours'),1,10)=? GROUP BY si.product_name ORDER BY quantity DESC LIMIT 5",[day])).rows;
 const methods=(await query(db.client,"SELECT p.method,SUM(p.amount_cents) total_cents FROM payment_attempts p JOIN sales s ON s.id=p.sale_id WHERE p.status='approved' AND s.status='completed' AND substr(datetime(s.completed_at,'-5 hours'),1,10)=? GROUP BY p.method",[day])).rows;
 const start=new Date(day+'T12:00:00Z');start.setUTCDate(start.getUTCDate()-6);const startDay=start.toISOString().slice(0,10);
 const daily=(await query(db.client,"SELECT substr(datetime(completed_at,'-5 hours'),1,10) day,COUNT(*) count,SUM(total_cents) total_cents FROM sales WHERE status='completed' AND substr(datetime(completed_at,'-5 hours'),1,10) BETWEEN ? AND ? GROUP BY day ORDER BY day",[startDay,day])).rows;
 const series=Array.from({length:7},(_,i)=>{const date=new Date(start);date.setUTCDate(date.getUTCDate()+i);const key=date.toISOString().slice(0,10),r=daily.find(r=>r.day===key);return {day:key,count:Number(r?.count||0),totalCents:Number(r?.total_cents||0)};});
 return {day,totals,top,methods,series,lowStock:(await stock(db)).filter(i=>Number(i.available_units)<Number(i.minimum_units))};
}

export async function publicPromotions(db:Database,entries?:Awaited<ReturnType<typeof catalog>>){const products=entries??await catalog(db);const ids=new Set(products.filter(p=>p.promotionId).map(p=>p.promotionId));return (await query(db.client,'SELECT p.id,p.title,p.description,c.id commercial_id FROM promotions p LEFT JOIN commercial_promotions c ON c.id=p.id WHERE p.active=1 ORDER BY p.id')).rows.filter(p=>!p.commercial_id||ids.has(String(p.id))).map(p=>({id:p.id,title:p.title,description:p.description}));}
