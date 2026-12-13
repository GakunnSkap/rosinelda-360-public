import {query,type SqlExecutor} from '../db';
import {localDay} from './common';
import {portionPlan,simulateEconomics,type CostBatch,type CostRecipe} from './waste-math';
export type CommercialDeal={id:string;variant_id:string;risk_batch_id:string|null;discount_bps:number;min_margin_bps:number;starts_on:string;ends_on:string;unit_limit:number|null;used_units:number;status:string;active:number;title:string};
export async function pricingContext(tx:SqlExecutor){
 const deals=(await query(tx,'SELECT c.*,p.active,p.title FROM commercial_promotions c JOIN promotions p ON p.id=c.id ORDER BY c.id')).rows as unknown as CommercialDeal[];
 const batches=(await query(tx,'SELECT id,ingredient_id ingredientId,expires_on expiresOn,remaining_units remainingUnits,unit_cost_cents unitCostCents FROM inventory_batches ORDER BY expires_on,id')).rows as unknown as CostBatch[];
 const minimum=(await query(tx,"SELECT key,value FROM settings WHERE key IN ('zw_min_margin_bps','zw_near_days')")).rows;
 return {deals,batches,minMarginBps:Number(minimum.find(r=>r.key==='zw_min_margin_bps')?.value??3000),nearDays:Number(minimum.find(r=>r.key==='zw_near_days')?.value??7),day:localDay()};
}
export function chooseDeal(ctx:Awaited<ReturnType<typeof pricingContext>>,variantId:string,normalPriceCents:number,recipe:CostRecipe[],quantity:number){
 const plan=portionPlan(recipe,ctx.batches,ctx.day,quantity);
 const eligible=ctx.deals.filter(d=>d.variant_id===variantId&&d.active&&d.status==='approved'&&d.starts_on<=ctx.day&&d.ends_on>=ctx.day&&(d.unit_limit===null||d.unit_limit-d.used_units>=quantity)&&(!d.risk_batch_id||plan.allocations.some(a=>a.batchId===d.risk_batch_id&&a.units>0)));
 return eligible.map(d=>{const economics=simulateEconomics(normalPriceCents,plan.costCents,d.discount_bps,Math.max(ctx.minMarginBps,d.min_margin_bps),quantity);return {deal:d,economics,costCents:plan.costCents};}).filter(x=>x.economics.allowed).sort((a,b)=>a.economics.priceCents-b.economics.priceCents||a.deal.id.localeCompare(b.deal.id))[0];
}
