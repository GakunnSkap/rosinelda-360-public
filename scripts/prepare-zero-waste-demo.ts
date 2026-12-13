import {getDb,query,write,type Database} from '../src/lib/db';
import {localDay,now,uid} from '../src/lib/services/common';
import {addDays} from '../src/lib/services/waste-math';
import {quoteSale} from '../src/lib/services/pricing';
import {checkout} from '../src/lib/services/sales';
export async function prepareWasteDemo(db:Database){
 const marker=(await query(db.client,"SELECT value FROM settings WHERE key='zw007_demo_version'")).rows[0];if(marker)return {alreadyPrepared:true};
 const day=localDay(),actor={id:'demo-admin',role:'admin'}as const;
 await write(db,async tx=>{
  const image=(await query(tx,"SELECT image_url FROM products WHERE id='demo-product-1'")).rows[0]?.image_url||null;
  await tx.batch([
   {sql:"INSERT INTO ingredients(id,name,unit,minimum_units) VALUES('zw007-fruta','Fruta de temporada · Demo Zero Waste','g',100),('zw007-helado','Helado base · Demo Zero Waste','g',100) ON CONFLICT(id) DO NOTHING",args:[]},
   {sql:"INSERT INTO products(id,category_id,name,image_url,active) VALUES('zw007-product','copas','Copa de temporada · Demo Zero Waste',?,1) ON CONFLICT(id) DO NOTHING",args:[image]},
   {sql:"INSERT INTO product_variants(id,product_id,name,price_cents,active) VALUES('zw007-variant','zw007-product','Porción de demostración',600,1) ON CONFLICT(id) DO NOTHING",args:[]},
   {sql:"INSERT INTO recipes(id,variant_id,ingredient_id,units) VALUES('zw007-r-fruta','zw007-variant','zw007-fruta',120),('zw007-r-helado','zw007-variant','zw007-helado',100) ON CONFLICT(id) DO NOTHING",args:[]}
  ]);
  for(const id of ['fruta','helado']){const batch='zw007-fresh-'+id;const b=await query(tx,'INSERT INTO inventory_batches(id,ingredient_id,label,expires_on,remaining_units,unit_cost_cents) VALUES(?,?,?,?,10000,1) ON CONFLICT(id) DO NOTHING',[batch,'zw007-'+id,'DEMO007 · Lote estable',addDays(day,60)]);if(b.rowsAffected)await query(tx,`INSERT INTO inventory_movements(id,batch_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) VALUES(?,?,'intake',10000,1,?,'g','Escenario simulado 007',?,?)`,['zw007-intake-'+id,batch,id==='fruta'?'Fruta de temporada · Demo Zero Waste':'Helado base · Demo Zero Waste',actor.id,now()]);}
 });
 // Idempotent simulated history: only our own sale IDs are backdated, never existing business data.
 for(const [n,quantity]of [3,2,3,1,2,2,1].entries()){
  const key='zw007-history-v1-'+n;if((await query(db.client,'SELECT key FROM checkout_requests WHERE key=?',[key])).rows.length)continue;
  const cart={items:[{variantId:'zw007-variant',quantity}],discountCents:0,customer:'Consumidor final'},q=await quoteSale(db,actor,cart);
  const r=await checkout(db,actor,{...cart,quoteId:q.id,idempotencyKey:key,payment:{method:'card',result:'approved'}});if(r.status!=='approved')throw new Error('Controlled demo history could not be recorded');
  const date=addDays(day,-n-1)+'T17:00:00.000Z';await write(db,async tx=>{await query(tx,'UPDATE sales SET created_at=?,completed_at=? WHERE id=?',[date,date,r.saleId]);await query(tx,'INSERT INTO audit_events(id,actor_id,action,entity_id,details,created_at) VALUES(?,?,?,?,?,?)',[uid(),actor.id,'zero_waste.demo_history',r.saleId,JSON.stringify({simulated:true,quantity,date}),now()]);});
 }
 await write(db,async tx=>{
  for(const [id,label,date,units]of [['zw007-risk','DEMO007 · Fruta próxima a vencer',addDays(day,1),1200],['zw007-expired','DEMO007 · Fruta caducada (no utilizable)',addDays(day,-1),600]]as const){
   const b=await query(tx,'INSERT INTO inventory_batches(id,ingredient_id,label,expires_on,remaining_units,unit_cost_cents) VALUES(?,?,?,?,?,1) ON CONFLICT(id) DO NOTHING',[id,'zw007-fruta',label,date,units]);
   if(b.rowsAffected)await query(tx,`INSERT INTO inventory_movements(id,batch_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) VALUES(?,?,'intake',?,1,'Fruta de temporada · Demo Zero Waste','g','Escenario simulado 007: no representa ingreso real',?,?)`,['intake-'+id,id,units,actor.id,now()]);
  }
  await query(tx,"INSERT INTO settings(key,value) VALUES('zw007_demo_version','1') ON CONFLICT(key) DO NOTHING");
  await query(tx,'INSERT INTO audit_events(id,actor_id,action,entity_id,details,created_at) VALUES(?,?,?,?,?,?)',[uid(),actor.id,'zero_waste.demo_prepared','zw007',JSON.stringify({simulated:true,historySales:7,riskUnits:1200,expiredUnits:600,recipe:'120 g fruta + 100 g helado',declaredCostCents:220,normalPriceCents:600}),now()]);
 });return {alreadyPrepared:false};
}
if(process.argv[1]?.endsWith('/prepare-zero-waste-demo.ts')){
 const url=process.env.TURSO_DATABASE_URL||'';if(url.startsWith('libsql://')&&(!url.startsWith('libsql://rosinelda-360-')||process.env.CONFIRM_ZERO_WASTE_DEMO_DATABASE!==url||process.argv[2]!=='--append-controlled-demo'))throw new Error('Explicit dedicated destination and append-only demo acknowledgment required');
 const db=getDb();try{console.log(await prepareWasteDemo(db));}finally{db.client.close();}
}
