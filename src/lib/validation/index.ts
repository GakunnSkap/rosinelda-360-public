import { z } from 'zod';
z.config(z.locales.es());
const key=z.string().min(8).max(100).regex(/^[a-zA-Z0-9_-]+$/);
const cents=z.number().int().min(0).max(2147483647);
export const checkoutSchema=z.object({
 idempotencyKey:key,quoteId:z.string().uuid(),saleId:z.string().uuid().optional(),
 items:z.array(z.object({variantId:z.string().min(1).max(100),quantity:z.number().int().min(1).max(100)}).strict()).min(1).max(50),
 discountCents:cents.default(0),customer:z.string().trim().min(1).max(100).default('Consumidor final'),
 payment:z.discriminatedUnion('method',[
  z.object({method:z.literal('cash'),tenderedCents:cents}).strict(),
  z.object({method:z.literal('card'),result:z.enum(['approved','rejected'])}).strict(),
  z.object({method:z.literal('transfer'),reference:z.string().trim().min(3).max(80)}).strict()
 ])
}).strict().refine(v=>new Set(v.items.map(i=>i.variantId)).size===v.items.length,{message:'No repita variantes; actualice la cantidad'});
export const quoteSchema=z.object({items:z.array(z.object({variantId:z.string().min(1).max(100),quantity:z.number().int().min(1).max(100)}).strict()).min(1).max(50),discountCents:cents.default(0),customer:z.string().trim().min(1).max(100).default('Consumidor final')}).strict().refine(v=>new Set(v.items.map(i=>i.variantId)).size===v.items.length);

export type CheckoutInput=z.infer<typeof checkoutSchema>;
export const voidSchema=z.object({idempotencyKey:key,reason:z.string().trim().min(3).max(250)}).strict();
export const productSchema=z.object({variantId:z.string().min(1).max(100).optional(),name:z.string().trim().min(2).max(100),categoryId:z.string().min(1).max(100),imageUrl:z.union([z.literal(''),z.string().regex(/^\/media\/[a-z0-9-]+\.webp$/),z.url().refine(u=>{const x=new URL(u);return x.protocol==='https:' && !x.username && !x.password && !x.port && x.hostname.endsWith('.public.blob.vercel-storage.com');},'Solo imágenes de Vercel Blob')]).default(''),active:z.boolean().default(true),variantName:z.string().trim().min(1).max(60).default('Regular'),priceCents:cents.max(1000000)}).strict();
export const intakeSchema=z.object({ingredientId:z.string().min(1).max(100),label:z.string().trim().min(2).max(100),expiresOn:z.iso.date(),units:z.number().int().min(1).max(10000000),unitCostCents:cents.max(1000000)}).strict();
export const adjustmentSchema=z.object({batchId:z.string().min(1).max(100),units:z.number().int().min(1).max(10000000),reason:z.string().trim().min(3).max(250)}).strict();
export const recipeSchema=z.object({variantId:z.string().min(1).max(100),ingredients:z.array(z.object({ingredientId:z.string().min(1).max(100),units:z.number().int().min(1).max(1000000)}).strict()).min(1).max(50)}).strict().refine(x=>new Set(x.ingredients.map(i=>i.ingredientId)).size===x.ingredients.length);
export const loginSchema=z.object({username:z.string().trim().min(1).max(60),password:z.string().min(1).max(128)}).strict();
export const taxSchema=z.object({taxBps:z.number().int().min(0).max(10000)}).strict();
export const variantSchema=z.object({productId:z.string().min(1).max(100),name:z.string().trim().min(1).max(60),priceCents:cents.max(1000000),active:z.boolean()}).strict();
export const ingredientSchema=z.object({name:z.string().trim().min(2).max(100),unit:z.enum(['g','ml','unit']),minimumUnits:z.number().int().min(0).max(10000000)}).strict();
export const institutionSchema=z.object({contact:z.string().trim().max(1000),address:z.string().trim().max(300),phone:z.string().trim().max(80),hours:z.string().trim().max(300)}).strict();
export const userEditSchema=z.object({username:z.string().regex(/^[a-z0-9._-]{3,60}$/),role:z.enum(['admin','cashier']),active:z.boolean()}).strict();
export const promotionSchema=z.object({title:z.string().trim().min(2).max(100),description:z.string().trim().min(2).max(500),active:z.boolean(),productIds:z.array(z.string().min(1).max(100)).max(50)}).strict();
