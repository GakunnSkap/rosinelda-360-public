import { beforeEach,afterEach,it,expect } from 'vitest';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { makeDatabase,query,type Database } from '../src/lib/db';
import { seed } from '../scripts/seed';
import { quoteSale } from '../src/lib/services/pricing';
import { checkout } from '../src/lib/services/sales';
import { saveProduct } from '../src/lib/services/catalog';
import { mkdtempSync,rmSync } from 'node:fs';import { tmpdir } from 'node:os';import {join} from 'node:path';
let db:Database,dir:string;const actor={id:'demo-admin',role:'admin'}as const;
const cart={items:[{variantId:'demo-variant-1',quantity:1}],discountCents:0,customer:'Consumidor final'};
beforeEach(async()=>{dir=mkdtempSync(join(tmpdir(),'r005-'));db=makeDatabase('file:'+join(dir,'test.db'));await migrate(db.orm,{migrationsFolder:'./drizzle'});await seed(db);});afterEach(()=>{db.client.close();rmSync(dir,{recursive:true,force:true});});
it('regresión exacta $5,03/$5,75: reconfirma dentro del cobro sin pago, factura o consumo',async()=>{
 await query(db.client,"UPDATE product_variants SET price_cents=437 WHERE id='demo-variant-1'");const quote=await quoteSale(db,actor,cart);expect(quote.total).toBe(503);
 await query(db.client,"UPDATE product_variants SET price_cents=500 WHERE id='demo-variant-1'");
 const before=(await query(db.client,'SELECT id,remaining_units FROM inventory_batches ORDER BY id')).rows;
 const input={...cart,quoteId:quote.id,idempotencyKey:'requote-005',payment:{method:'cash',tenderedCents:503}};
 const r=await checkout(db,actor,input);expect(r.status).toBe('requote');if(r.status!=='requote')throw new Error();expect(r.previous.total).toBe(503);expect(r.quote.total).toBe(575);expect(r.affectedProducts).toContain('Copa Rosinelda');
 expect((await query(db.client,'SELECT * FROM payment_attempts')).rows).toHaveLength(0);expect((await query(db.client,'SELECT * FROM invoices')).rows).toHaveLength(0);expect((await query(db.client,'SELECT id,remaining_units FROM inventory_batches ORDER BY id')).rows).toEqual(before);expect(await checkout(db,actor,input)).toEqual(r);
 const poor=await checkout(db,actor,{...input,quoteId:r.quote.id,idempotencyKey:'accepted-005'});expect(poor.status).toBe('rejected');
 const paid=await checkout(db,actor,{...input,quoteId:r.quote.id,idempotencyKey:'paid-005-01',payment:{method:'cash',tenderedCents:1000}});expect(paid.status).toBe('approved');if(paid.status==='requote')throw new Error();expect(paid.changeCents).toBe(425);
});
it.each(['tax','discount','promotion','expiry'])('reconfirma cambios de %s y no descuenta stock',async kind=>{
 const quote=await quoteSale(db,actor,cart);let discountCents=0;
 if(kind==='tax')await query(db.client,"UPDATE settings SET value='1200' WHERE key='tax_bps'");
 if(kind==='discount')discountCents=10;
 if(kind==='promotion')await query(db.client,"UPDATE promotions SET description='Cambio demo'");
 if(kind==='expiry')await query(db.client,'UPDATE sale_quotes SET expires_at=0 WHERE id=?',[quote.id]);
 const r=await checkout(db,actor,{...cart,discountCents,quoteId:quote.id,idempotencyKey:'changed-'+kind,payment:{method:'card',result:'approved'}});expect(r.status).toBe('requote');expect((await query(db.client,'SELECT * FROM sales')).rows).toHaveLength(0);
});
it('editar variante exacta no modifica la otra variante del mismo producto',async()=>{
 await query(db.client,"INSERT INTO product_variants(id,product_id,name,price_cents,active) VALUES('aaa-second','demo-product-1','Grande',700,1)");
 await saveProduct(db,actor,{variantId:'demo-variant-1',name:'Copa Rosinelda',categoryId:'copas',variantName:'Regular',priceCents:450,active:true},'demo-product-1');
 expect((await query(db.client,"SELECT price_cents FROM product_variants WHERE id='aaa-second'")).rows[0].price_cents).toBe(700);expect((await query(db.client,"SELECT price_cents FROM product_variants WHERE id='demo-variant-1'")).rows[0].price_cents).toBe(450);
});
it('cotización de otro usuario y checkout sin cotización son rechazados',async()=>{
 const quote=await quoteSale(db,actor,cart);
 await expect(checkout(db,{id:'demo-cashier',role:'cashier'},{...cart,quoteId:quote.id,idempotencyKey:'foreign-quote',payment:{method:'card',result:'approved'}})).rejects.toThrow();
 await expect(checkout(db,actor,{...cart,idempotencyKey:'no-quote-01',payment:{method:'card',result:'approved'}})).rejects.toThrow();
});
it('la misma clave confirmada conserva su resultado tras cambiar precio y caducar la cotización',async()=>{const quote=await quoteSale(db,actor,cart),input={...cart,quoteId:quote.id,idempotencyKey:'confirmed-retry',payment:{method:'card',result:'approved'}};const first=await checkout(db,actor,input);expect(first.status).toBe('approved');await query(db.client,"UPDATE product_variants SET price_cents=900 WHERE id='demo-variant-1'");await query(db.client,'UPDATE sale_quotes SET expires_at=0 WHERE id=?',[quote.id]);expect(await checkout(db,actor,input)).toEqual(first);expect((await query(db.client,'SELECT id FROM invoices')).rows).toHaveLength(1);});
