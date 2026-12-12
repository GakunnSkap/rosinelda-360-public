import { beforeEach,afterEach,describe,it,expect } from 'vitest';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeDatabase,databaseUrl,query,type Database } from '../src/lib/db';
import { seed,DEMO_PASSWORD } from '../scripts/seed';
import { login,logout,authenticate } from '../src/lib/auth/service';
import { checkout as actualCheckout,voidInvoice,totals,type PaymentResult } from '../src/lib/services/sales';
import { saveProduct,setTax,saveRecipe,catalog,intake,adjustStock,dashboard } from '../src/lib/services/catalog';
import { parseMoney } from '../src/lib/money';
import { quoteSale } from '../src/lib/services/pricing';
import type { Actor } from '../src/lib/services/common';
const quoteCache=new Map<string,Promise<string>>();
async function checkout(database:Database,actor:Actor,raw:unknown):Promise<PaymentResult>{
 const input=raw as ReturnType<typeof sale>;const cacheKey=String(input.idempotencyKey);
 let pending=quoteCache.get(cacheKey);if(!pending){pending=quoteSale(database,actor,{items:input.items,discountCents:input.discountCents,customer:input.customer}).then(q=>q.id);quoteCache.set(cacheKey,pending);}const quoteId=await pending;
 const r=await actualCheckout(database,actor,{...input,quoteId});if(r.status==='requote')throw new Error('Unexpected requote in legacy scenario');return r;
}
let db:Database,dir:string;
const admin={id:'demo-admin',role:'admin'} as const,cashier={id:'demo-cashier',role:'cashier'} as const;
const sale=(key='payment-0001',extras:Record<string,unknown>={})=>({idempotencyKey:key,items:[{variantId:'demo-variant-1',quantity:1}],discountCents:0,customer:'Consumidor final',payment:{method:'cash',tenderedCents:1000},...extras});
const number=async(sql:string)=>Number((await query(db.client,sql)).rows[0].n);
beforeEach(async()=>{quoteCache.clear();dir=mkdtempSync(join(tmpdir(),'rosinelda-test-'));db=makeDatabase('file:'+join(dir,'test.db'));await db.client.execute('PRAGMA journal_mode=WAL');await migrate(db.orm,{migrationsFolder:'./drizzle'});await seed(db);});
afterEach(()=>{db.client.close();rmSync(dir,{recursive:true,force:true});});
describe('persistencia, identidad y restricciones',()=>{
 it('seed idempotente no repone stock ni cambia usuarios y persiste al reabrir',async()=>{
  const hash=(await query(db.client,"SELECT password_hash FROM users WHERE id='demo-admin'")).rows[0].password_hash;
  await checkout(db,cashier,sale());await seed(db);expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(49900);
  expect((await query(db.client,"SELECT password_hash FROM users WHERE id='demo-admin'")).rows[0].password_hash).toBe(hash);
  db.client.close();db=makeDatabase('file:'+join(dir,'test.db'));expect(await number('SELECT COUNT(*) n FROM invoices')).toBe(1);expect((await catalog(db)).length).toBe(21);
 });
 it('hash scrypt, sesión hasheada, cierre y caducidad',async()=>{
  await expect(login(db,'admin.demo','incorrecta')).rejects.toMatchObject({status:401});
  const session=await login(db,'admin.demo',DEMO_PASSWORD);expect(await authenticate(db,session.token)).toEqual(admin);
  expect((await query(db.client,'SELECT id FROM sessions')).rows[0].id).not.toBe(session.token);
  await logout(db,session.token);expect(await authenticate(db,session.token)).toBeNull();
  const next=await login(db,'cajero.demo',DEMO_PASSWORD);await query(db.client,'UPDATE sessions SET expires_at=0');expect(await authenticate(db,next.token)).toBeNull();
 });
 it('limita intentos fallidos de login',async()=>{for(let i=0;i<5;i++)await expect(login(db,'admin.demo','fallo')).rejects.toMatchObject({status:401});await expect(login(db,'admin.demo',DEMO_PASSWORD)).rejects.toMatchObject({status:429});});
 it('cajero no modifica catálogo, impuestos, recetas ni stock; rol falso tampoco',async()=>{
  const product={name:'Producto demo',categoryId:'copas',priceCents:100};
  await expect(saveProduct(db,cashier,product)).rejects.toMatchObject({status:403});
  await expect(saveProduct(db,{...cashier,role:'admin'},product)).rejects.toMatchObject({status:401});
  await expect(setTax(db,cashier,{taxBps:0})).rejects.toMatchObject({status:403});
  await expect(saveRecipe(db,cashier,{variantId:'demo-variant-1',ingredients:[{ingredientId:'helado',units:1}]})).rejects.toMatchObject({status:403});
  await expect(adjustStock(db,cashier,{batchId:'demo-batch-helado',units:1,reason:'Prueba'})).rejects.toMatchObject({status:403});
 });
 it('CHECK, FK y UNIQUE rechazan datos corruptos directamente',async()=>{
  await expect(query(db.client,"UPDATE inventory_batches SET remaining_units=-1")).rejects.toThrow();
  await expect(query(db.client,"UPDATE inventory_batches SET remaining_units=1.5")).rejects.toThrow();
  await expect(query(db.client,"UPDATE product_variants SET price_cents=1.2")).rejects.toThrow();
  await expect(query(db.client,"UPDATE users SET role='root'")).rejects.toThrow();
  await expect(query(db.client,"UPDATE products SET category_id='missing'")).rejects.toThrow();
  await expect(query(db.client,"INSERT INTO categories(id,name) VALUES('copy','Copas')")).rejects.toThrow();
 });
 it('producción exige Turso y token, sin fallback silencioso',()=>{
  expect(()=>databaseUrl({NODE_ENV:'production'})).toThrow();expect(()=>databaseUrl({NODE_ENV:'production',TURSO_DATABASE_URL:'file:test.db',TURSO_AUTH_TOKEN:'x'})).toThrow();expect(databaseUrl({NODE_ENV:'production',TURSO_DATABASE_URL:'libsql://demo.turso.io',TURSO_AUTH_TOKEN:'x'})).toBe('libsql://demo.turso.io');
 });
});
describe('ventas atómicas e idempotentes',()=>{
 it('calcula centavos sin coma flotante, IVA y descuento',async()=>{
  expect(parseMoney('3.07')).toBe(307);expect(()=>parseMoney('3.071')).toThrow();expect(totals(300,25,1500)).toEqual({subtotal:300,discount:25,taxBps:1500,tax:41,total:316});
  const result=await checkout(db,cashier,sale('discount-001',{discountCents:25}));expect(result.totalCents).toBe(316);expect(result.changeCents).toBe(684);
  await expect(checkout(db,cashier,sale('tampered-01',{totalCents:1}))).rejects.toThrow();
 });
 it('rechazo persiste sin stock ni factura y permite reintento en la misma venta',async()=>{
  const rejected=await checkout(db,cashier,sale('rejected-01',{payment:{method:'card',result:'rejected'}}));expect(rejected.status).toBe('rejected');expect(await number('SELECT COUNT(*) n FROM invoices')).toBe(0);expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(50000);
  expect(await checkout(db,cashier,sale('rejected-01',{payment:{method:'card',result:'rejected'}}))).toEqual(rejected);
  const approved=await checkout(db,cashier,sale('approved-01',{saleId:rejected.saleId,payment:{method:'transfer',reference:'DEMO-001'}}));expect(approved.status).toBe('approved');expect(await number('SELECT COUNT(*) n FROM sales')).toBe(1);expect(await number('SELECT COUNT(*) n FROM payment_attempts')).toBe(2);
 });
 it('efectivo insuficiente queda registrado',async()=>{const r=await checkout(db,cashier,sale('cash-fail-01',{payment:{method:'cash',tenderedCents:1}}));expect(r.status).toBe('rejected');expect(await number('SELECT COUNT(*) n FROM payment_attempts')).toBe(1);});
 it('la misma clave cobra y descuenta una sola vez; otra carga colisiona',async()=>{
  const first=await checkout(db,cashier,sale());expect(await checkout(db,cashier,sale())).toEqual(first);expect(await number('SELECT COUNT(*) n FROM invoices')).toBe(1);expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(49900);
  await expect(checkout(db,cashier,sale('payment-0001',{discountCents:1}))).rejects.toMatchObject({status:409});
  await expect(checkout(db,cashier,sale('another-001',{saleId:first.saleId}))).rejects.toMatchObject({status:409});
 });
 it('stock compartido agregado y vencido no permite vender',async()=>{
  await query(db.client,"UPDATE inventory_batches SET remaining_units=150 WHERE ingredient_id='helado'");
  const result=await checkout(db,cashier,sale('stock-00001',{items:[{variantId:'demo-variant-1',quantity:1},{variantId:'demo-variant-2',quantity:1}]}));expect(result.status).toBe('rejected');expect(await number('SELECT COUNT(*) n FROM invoices')).toBe(0);
  await query(db.client,"UPDATE inventory_batches SET expires_on='2000-01-01'");expect((await checkout(db,cashier,sale('expired-001'))).status).toBe('rejected');
 });
 it('descuenta FEFO y anula restaurando lotes originales exactamente una vez aunque cambien receta y precios',async()=>{
  await intake(db,admin,{ingredientId:'helado',label:'Próximo a vencer demo',expiresOn:'2098-01-01',units:50,unitCostCents:2});
  const r=await checkout(db,cashier,sale());expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(49950);
  await saveRecipe(db,admin,{variantId:'demo-variant-1',ingredients:[{ingredientId:'masa',units:800}]});await query(db.client,'UPDATE product_variants SET price_cents=9999');
  const v={idempotencyKey:'void-000001',reason:'Prueba de restauración'};await voidInvoice(db,admin,r.invoiceId!,v);await voidInvoice(db,admin,r.invoiceId!,v);
  expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(50000);expect(await number("SELECT COUNT(*) n FROM inventory_movements WHERE kind='restore'")).toBe(3);
  expect(await number('SELECT total_cents n FROM sales')).toBe(345);expect((await dashboard(db)).totals.total_cents).toBe(0);
  await expect(voidInvoice(db,admin,r.invoiceId!,{...v,idempotencyKey:'void-000002'})).rejects.toMatchObject({status:409});
 });
 it('cajero no anula; doble restauración queda prohibida por UNIQUE',async()=>{
  const r=await checkout(db,cashier,sale());await expect(voidInvoice(db,cashier,r.invoiceId!,{idempotencyKey:'void-000001',reason:'Motivo demo'})).rejects.toMatchObject({status:403});
  await voidInvoice(db,admin,r.invoiceId!,{idempotencyKey:'void-000001',reason:'Motivo demo'});
  await expect(query(db.client,"INSERT INTO inventory_movements SELECT 'duplicate',batch_id,sale_item_id,source_movement_id,kind,delta_units,unit_cost_cents,ingredient_name,unit,reason,actor_id,created_at FROM inventory_movements WHERE kind='restore' LIMIT 1")).rejects.toThrow();
 });
 it('anulaciones concurrentes restauran una sola vez',async()=>{
  const r=await checkout(db,cashier,sale()),other=makeDatabase('file:'+join(dir,'test.db'));
  const v={idempotencyKey:'concurrent-void',reason:'Anulación demo'};
  try{await Promise.all([voidInvoice(db,admin,r.invoiceId!,v),voidInvoice(other,admin,r.invoiceId!,v)]);expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(50000);expect(await number("SELECT COUNT(*) n FROM inventory_movements WHERE kind='restore'")).toBe(2);}finally{other.client.close();}
 });
 it('si falla la factura revierte pago, venta, secuencia y stock',async()=>{
  await query(db.client,"CREATE TRIGGER fail_invoice BEFORE INSERT ON invoices BEGIN SELECT RAISE(ABORT,'injected failure'); END");
  await expect(checkout(db,cashier,sale())).rejects.toThrow();expect(await number('SELECT COUNT(*) n FROM sales')).toBe(0);expect(await number('SELECT COUNT(*) n FROM payment_attempts')).toBe(0);expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(50000);expect(await number('SELECT next_number n FROM invoice_sequences')).toBe(1);
 });
 it('conexiones concurrentes no sobrevendan y generan secuencias únicas',async()=>{
  const other=makeDatabase('file:'+join(dir,'test.db'));
  try {
   const results=await Promise.all([checkout(db,cashier,sale('concurrent-1')),checkout(other,cashier,sale('concurrent-2'))]);expect(results.map(r=>r.invoiceNumber).sort()).toEqual([1,2]);
   await query(db.client,"UPDATE inventory_batches SET remaining_units=100 WHERE ingredient_id='helado'");
   const last=await Promise.all([checkout(db,cashier,sale('concurrent-3')),checkout(other,cashier,sale('concurrent-4'))]);expect(last.filter(r=>r.status==='approved')).toHaveLength(1);expect(await number("SELECT remaining_units n FROM inventory_batches WHERE id='demo-batch-helado'")).toBe(0);
  } finally{other.client.close();}
 });
 it('dos conexiones con misma clave finalizan una sola factura',async()=>{
  const other=makeDatabase('file:'+join(dir,'test.db'));try{const [a,b]=await Promise.all([checkout(db,cashier,sale()),checkout(other,cashier,sale())]);expect(a.invoiceId).toBe(b.invoiceId);expect(await number('SELECT COUNT(*) n FROM invoices')).toBe(1);}finally{other.client.close();}
 });
});
