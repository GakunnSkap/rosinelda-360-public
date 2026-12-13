import {pricingContext,chooseDeal} from './deals';
import {portionPlan} from './waste-math';
import {localDay} from './common';
import { publicDemo } from '../auth/demo';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { type SqlExecutor,type Database,query,write } from '../db';
import { quoteSchema } from '../validation';
import { AppError,assertActor,uid,type Actor } from './common';
export const fingerprint=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export type QuoteCart=z.infer<typeof quoteSchema>;
export type Recipe={ingredientId:string;name:string;unit:string;units:number};
export type QuoteLine={variantId:string;productId:string;productName:string;variantName:string;quantity:number;unitPriceCents:number;recipe:Recipe[];normalUnitPriceCents?:number;promotionId?:string;promotionTitle?:string;promotionCostCents?:number;riskBatchId?:string|null;riskWindowDays?:number};
export type Quote={id:string;lines:QuoteLine[];subtotal:number;discount:number;taxBps:number;tax:number;total:number;promotionFingerprint:string;customer:string;expiresAt:number};
export function totals(subtotal:number,discount:number,taxBps:number){
 if(![subtotal,discount,taxBps].every(Number.isSafeInteger)||subtotal<0||subtotal>2147483647||discount<0||discount>2147483647||discount>subtotal||taxBps<0||taxBps>10000)throw new AppError(422,'Importes inválidos');
 const tax=Math.floor(((subtotal-discount)*taxBps+5000)/10000),total=subtotal-discount+tax;
 if(!Number.isSafeInteger(total)||total>2147483647)throw new AppError(422,'Total fuera de rango');
 return {subtotal,discount,taxBps,tax,total};
}
export function cartKey(input:QuoteCart){return fingerprint({...input,items:[...input.items].sort((a,b)=>a.variantId<b.variantId?-1:a.variantId>b.variantId?1:0)});}
export async function priceCart(tx:SqlExecutor,input:QuoteCart):Promise<Omit<Quote,'id'|'expiresAt'>>{
 const lines:QuoteLine[]=[];const ctx=await pricingContext(tx);
 for(const item of [...input.items].sort((a,b)=>a.variantId<b.variantId?-1:a.variantId>b.variantId?1:0)){
  const v=(await query(tx,`SELECT v.*,p.name product_name,p.id product_id FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id=? AND v.active=1 AND p.active=1`,[item.variantId])).rows[0];
  if(!v)throw new AppError(422,'Producto desactivado o no disponible. Actualice el catálogo');
  const recipe=(await query(tx,'SELECT r.ingredient_id ingredientId,i.name,i.unit,r.units FROM recipes r JOIN ingredients i ON i.id=r.ingredient_id WHERE r.variant_id=? ORDER BY r.ingredient_id',[item.variantId])).rows as unknown as Recipe[];
  if(!recipe.length)throw new AppError(422,'Producto sin receta; solicite revisión al administrador');
  const deal=chooseDeal(ctx,item.variantId,Number(v.price_cents),recipe,item.quantity);
  // Reserve only in the in-memory FEFO plan: another line cannot promise the same risk lot/cost.
  // Checkout recalculates this plan under its write transaction, then consumes in variant order.
  const allocation=portionPlan(recipe,ctx.batches,ctx.day,item.quantity);
  for(const a of allocation.allocations){const batch=ctx.batches.find(b=>b.id===a.batchId)!;batch.remainingUnits-=a.units;}

  lines.push({variantId:item.variantId,productId:String(v.product_id),productName:String(v.product_name),variantName:String(v.name),quantity:item.quantity,unitPriceCents:deal?.economics.priceCents??Number(v.price_cents),recipe,...(deal?{normalUnitPriceCents:Number(v.price_cents),promotionId:deal.deal.id,promotionTitle:deal.deal.title,promotionCostCents:deal.costCents!,riskBatchId:deal.deal.risk_batch_id,riskWindowDays:ctx.nearDays}:{})});
 }
 const rate=(await query(tx,"SELECT value FROM settings WHERE key='tax_bps'")).rows[0];if(!rate)throw new AppError(503,'IVA no configurado');
 if(input.discountCents>0&&lines.some(l=>l.promotionId))throw new AppError(422,'No combine descuento manual y promoción automática. Quite el descuento manual para continuar.');
 const promos=(await query(tx,'SELECT * FROM promotions ORDER BY id')).rows;
 const links=(await query(tx,'SELECT promotion_id,product_id FROM promotion_products ORDER BY promotion_id,product_id')).rows;
 return {...totals(lines.reduce((sum,l)=>sum+l.quantity*l.unitPriceCents,0),input.discountCents,Number(rate.value)),lines,promotionFingerprint:fingerprint({promos,links,commercial:ctx.deals,day:localDay(),minMarginBps:ctx.minMarginBps,nearDays:ctx.nearDays}),customer:input.customer};
}
export async function storeQuote(tx:SqlExecutor,actor:Actor,input:QuoteCart,snapshot:Omit<Quote,'id'|'expiresAt'>):Promise<Quote>{
 const quote={...snapshot,id:uid(),expiresAt:Date.now()+15*60*1000};
 await query(tx,'INSERT INTO sale_quotes(id,user_id,cart_key,snapshot,fingerprint,expires_at) VALUES(?,?,?,?,?,?)',[quote.id,actor.id,cartKey(input),JSON.stringify(quote),fingerprint(snapshot),quote.expiresAt]);return quote;
}
export async function quoteSale(db:Database,actor:Actor,raw:unknown){const input=quoteSchema.parse(raw);if(publicDemo())input.customer='Consumidor final';return write(db,async tx=>{await assertActor(tx,actor);return storeQuote(tx,actor,input,await priceCart(tx,input));});}
