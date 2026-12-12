import type { InStatement } from '@libsql/client';
import { getDb,query,write,type Database } from '../src/lib/db';
import { hashPassword } from '../src/lib/auth/password';
export const DEMO_PASSWORD='RosineldaDemo2026!';
export async function seed(db:Database,permit?:{url:string;ack:string}) {
 if(process.env.NODE_ENV==='production' || process.env.TURSO_DATABASE_URL?.startsWith('libsql://')) {
  if(permit?.ack!=='INITIALIZE_EMPTY_DEMO_DATABASE'||!permit.url.startsWith('libsql://rosinelda-360-')||permit.url!==process.env.TURSO_DATABASE_URL||process.env.VERCEL)throw new Error('Remote demo initialization requires explicit dedicated database authorization');

 }
 const hashes=await Promise.all([hashPassword(DEMO_PASSWORD),hashPassword(DEMO_PASSWORD)]);
 const statements:InStatement[]=[];
 const add=(sql:string,args:(string|number)[]=[])=>{statements.push({sql,args});};
 await write(db,async tx=>{
  if(permit){
  const count=(await query(tx,"SELECT (SELECT COUNT(*) FROM users)+(SELECT COUNT(*) FROM products)+(SELECT COUNT(*) FROM sales)+(SELECT COUNT(*) FROM settings) n")).rows[0].n;
  if(Number(count)!==0)throw new Error('Remote initializer refuses a nonempty database');
  }
  for (const [i,role] of ['admin','cashier'].entries()) add('INSERT INTO users(id,username,password_hash,role,active) VALUES(?,?,?,?,1) ON CONFLICT(id) DO NOTHING',[`demo-${role}`,role==='admin'?'admin.demo':'cajero.demo',hashes[i],role]);
  for (const [id,name] of [['copas','Copas'],['bebidas','Bebidas'],['cafeteria','Cafetería'],['sabores','Sabores'],['conos','Conos'],['toppings','Toppings']]) add('INSERT INTO categories(id,name) VALUES(?,?) ON CONFLICT(id) DO NOTHING',[id,name]);
  const ingredients=[['helado','Helado base demo','g',1000],['fruta','Fruta mixta demo','g',1000],['crema','Crema demo','ml',500],['masa','Masa demo','g',500],['cafe','Café demo','g',100],['leche','Leche demo','ml',500]] as const;
  for (const [id,name,unit,min] of ingredients) {
   add('INSERT INTO ingredients(id,name,unit,minimum_units) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING',[id,name,unit,min]);
   add('INSERT INTO inventory_batches(id,ingredient_id,label,expires_on,remaining_units,unit_cost_cents) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',[`demo-batch-${id}`,id,'Lote demostrativo','2099-12-31',50000,1]);
   add('INSERT INTO inventory_movements(id,batch_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at) SELECT ?,?,?,?,?,?,?,?,?,? WHERE changes()>0',[`demo-intake-${id}`,`demo-batch-${id}`,'intake',50000,1,name,unit,'Stock inicial DEMO','demo-admin',new Date().toISOString()]);
  }
  const names=['Copa Rosinelda','Copa Tropical','Copa Amor','Copa Mix','Copa Payaso','Banana Split','Fresas con crema','Duraznos con crema','Ensalada de Frutas','Copa Frisky','Frozen de sabores','Granizado de sabores','Granizado Natural','Heladitos de palo','Sanduches','Crepes','Waffles','Desayunos','Affogato','Late Frío','Mocaccino'];
  for (const [i,name] of names.entries()) {
   const id=`demo-product-${i+1}`,variant=`demo-variant-${i+1}`;const category=i<10?'copas':(i<14 || i>17)?'bebidas':'cafeteria';
   add('INSERT INTO products(id,category_id,name,active) VALUES(?,?,?,1) ON CONFLICT(id) DO NOTHING',[id,category,name]);
   add('INSERT INTO product_variants(id,product_id,name,price_cents,active) VALUES(?,?,?,?,1) ON CONFLICT(id) DO NOTHING',[variant,id,'Porción demo',300+i*25]);
   const recipe=category==='copas'?[['helado',100],['fruta',80]]:category==='bebidas'?[['leche',150],['cafe',10]]:[['masa',150],['crema',30]];
   for(const [ingredient,units] of recipe) add('INSERT INTO recipes(id,variant_id,ingredient_id,units) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING',[`${variant}-${ingredient}`,variant,ingredient,units]);
  }
  add("INSERT INTO settings(key,value) VALUES('tax_bps','1500'),('demo_mode','true'),('contact','Contacto por confirmar con Rosinelda') ON CONFLICT(key) DO NOTHING");
  add("INSERT INTO invoice_sequences(id,next_number) VALUES('internal',1) ON CONFLICT(id) DO NOTHING");
  add("INSERT INTO promotions(id,title,description,active) VALUES('demo-promo','Descubre tu próxima copa','Promoción demostrativa. Condiciones comerciales pendientes de aprobación.',1) ON CONFLICT(id) DO NOTHING");
  await tx.batch(statements);
 });
}
if(process.argv[1]?.endsWith('/seed.ts')) {const db=getDb();try{await seed(db);console.log('Seed DEMO idempotente aplicado; usuarios admin.demo / cajero.demo (credenciales en README)');}finally{db.client.close();}}
