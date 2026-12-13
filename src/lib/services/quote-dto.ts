import type {Quote} from './pricing';
import type {CheckoutResult} from './sales';
// Cost snapshots are required for server-side attribution, not for the cashier's quote.
export function clientQuote(quote:Quote):Quote{return {...quote,lines:quote.lines.map(line=>{const result={...line};delete result.promotionCostCents;return result;})};}
export function clientCheckout(result:CheckoutResult):CheckoutResult{return result.status==='requote'?{...result,previous:clientQuote(result.previous),quote:clientQuote(result.quote)}:result;}
