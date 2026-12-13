export type CostBatch={id:string;ingredientId:string;expiresOn:string;remainingUnits:number;unitCostCents:number};
export type CostRecipe={ingredientId:string;units:number;name?:string;unit?:string};
export function addDays(day:string,days:number){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export function portionPlan(recipe:CostRecipe[],batches:CostBatch[],day:string,quantity=1){
 const usable=batches.filter(b=>b.expiresOn>=day&&b.remainingUnits>0).sort((a,b)=>a.expiresOn.localeCompare(b.expiresOn)||(a.id<b.id?-1:a.id>b.id?1:0));
 const maxPortions=recipe.length?Math.min(...recipe.map(r=>Math.floor(usable.filter(b=>b.ingredientId===r.ingredientId).reduce((s,b)=>s+b.remainingUnits,0)/r.units))):0;
 const allocations:{batchId:string;ingredientId:string;units:number;costCents:number;expiresOn:string}[]=[];
 let cost=0,known=recipe.length>0&&quantity>0&&quantity<=maxPortions;
 for(const r of recipe){let needed=r.units*quantity;for(const b of usable.filter(b=>b.ingredientId===r.ingredientId)){const units=Math.min(needed,b.remainingUnits);if(!units)continue;if(!Number.isSafeInteger(b.unitCostCents)||b.unitCostCents<0)known=false;const value=units*b.unitCostCents;cost+=value;if(!Number.isSafeInteger(cost)||!Number.isSafeInteger(value))known=false;allocations.push({batchId:b.id,ingredientId:r.ingredientId,units,costCents:value,expiresOn:b.expiresOn});needed-=units;if(!needed)break;}if(needed)known=false;}
 return {maxPortions,costCents:known?Math.ceil(cost/quantity):null,totalCostCents:known?cost:null,allocations};
}
export function simulateEconomics(normalPriceCents:number,costCents:number|null,discountBps:number,minMarginBps:number,portions:number){
 const valid=[normalPriceCents,discountBps,minMarginBps,portions].every(Number.isSafeInteger)&&normalPriceCents>0&&discountBps>=0&&discountBps<=9000&&minMarginBps>=0&&minMarginBps<=9000&&portions>0;
 const priceCents=valid?Math.ceil(normalPriceCents*(10000-discountBps)/10000):0;
 const floorPriceCents=costCents===null?null:Math.ceil(costCents*10000/(10000-minMarginBps));
 const marginBps=costCents===null||!priceCents?null:Math.floor((priceCents-costCents)*10000/priceCents);
 return {priceCents,floorPriceCents,marginBps,allowed:valid&&costCents!==null&&floorPriceCents!==null&&priceCents>=floorPriceCents,revenueCents:priceCents*portions,grossProfitCents:costCents===null?null:(priceCents-costCents)*portions,discountCents:normalPriceCents-priceCents};
}

export function promotionEnd(day:string,expiresOn:string){const horizon=addDays(day,30);return expiresOn<horizon?expiresOn:horizon;}
