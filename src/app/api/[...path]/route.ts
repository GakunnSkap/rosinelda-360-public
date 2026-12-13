import {clientQuote,clientCheckout} from '@/lib/services/quote-dto';
import {wasteOverview,approveWastePromotion,saveWasteSettings,setWastePromotionState,discardWaste,flavorInsights} from '@/lib/services/zero-waste';
import { NextRequest,NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z,ZodError } from 'zod';
import { getDb,query,write } from '@/lib/db';
import { saveVariant,saveIngredient,updateUser,resetPassword,setInstitution,institution,promotions,invoicePage,movementsPage } from '@/lib/services/operations';
import { login,logout,authenticate } from '@/lib/auth/service';
import { hashPassword } from '@/lib/auth/password';
import { COOKIE } from '@/lib/auth/session';
import { AppError,assertActor,audit,uid } from '@/lib/services/common';
import { quoteSale } from '@/lib/services/pricing';
import { checkout,voidInvoice } from '@/lib/services/sales';
import { catalog,saveProduct,deactivateProduct,intake,adjustStock,saveRecipe,setTax,stock,dashboard,savePromotion,publicPromotions } from '@/lib/services/catalog';
import { loginSchema } from '@/lib/validation';
import { publicDemo,protectDemoIdentity,limitRequest,networkSubject } from '@/lib/auth/demo';
export const runtime='nodejs';export const dynamic='force-dynamic';
type Context={params:Promise<{path:string[]}>};
async function handle(request:NextRequest,context:Context) {
 try {
  const parts=(await context.params).path;const path=parts.join('/');const method=request.method;
  const mutating=method!=='GET';
  if(mutating) {
   const origin=request.headers.get('origin');
   let sameOrigin=false;
   try {const url=new URL(origin || '');sameOrigin=url.host===request.headers.get('host') && url.protocol===(request.headers.get('x-forwarded-proto') || new URL(request.url).protocol.replace(':',''))+':';}catch{}
   if(!sameOrigin)throw new AppError(403,'Origen no permitido');
  }
  if(mutating && Number(request.headers.get('content-length')||0)>32768)throw new AppError(413,'Solicitud demasiado grande');
  async function body(){const text=await request.text();if(Buffer.byteLength(text)>32768)throw new AppError(413,'Solicitud demasiado grande');try{return JSON.parse(text);}catch{throw new AppError(400,'JSON inválido');}}
  const db=getDb(),jar=await cookies();
  if(path==='auth/login' && method==='POST') {
   if(publicDemo())await limitRequest(db,networkSubject(request.headers),'login',12);
   const input=loginSchema.parse(await body());const session=await login(db,input.username,input.password,networkSubject(request.headers));
   jar.set(COOKIE,session.token,{httpOnly:true,secure:process.env.NODE_ENV==='production'&&process.env.LOCAL_PRODUCTION_PREVIEW!=='1',sameSite:'lax',path:'/',expires:new Date(session.expires)});
   return NextResponse.json({role:session.actor.role,mustChangePassword:!!session.actor.mustChangePassword});
  }
  const actor=await authenticate(db,jar.get(COOKIE)?.value);
  if(path==='auth/logout' && method==='POST') {if(jar.get(COOKIE)?.value)await logout(db,jar.get(COOKIE)!.value);jar.delete(COOKIE);return NextResponse.json({ok:true});}
  if(path==='catalog' && method==='GET')return NextResponse.json(await catalog(db));
  if(path==='promotions' && method==='GET')return NextResponse.json(await publicPromotions(db));
  if(!actor)throw new AppError(401,'Inicie sesión');
  await assertActor(db.client,actor,false,true);
  if(publicDemo()&&mutating)await limitRequest(db,jar.get(COOKIE)!.value,path==='quotes'?'quotes':'mutation',path==='quotes'?60:30);
  if(publicDemo()&&mutating&&(path==='users'||parts[0]==='users'||path==='auth/password'))protectDemoIdentity();
  if(path==='session' && method==='GET')return NextResponse.json(actor);
  if(actor.mustChangePassword&&!['auth/password','session'].includes(path))throw new AppError(403,'Debe cambiar su contraseña antes de operar');
  if(path==='flavor-insights'&&method==='GET')return NextResponse.json(await flavorInsights(db));
  if(path==='quotes' && method==='POST')return NextResponse.json(clientQuote(await quoteSale(db,actor,await body())));
  if(path==='auth/password' && method==='PUT')return NextResponse.json(await resetPassword(db,actor,actor.id,await body(),true));
  if(actor.mustChangePassword&&path!=='session')throw new AppError(403,'Debe cambiar su contraseña antes de operar');
  if(path==='checkout' && method==='POST')return NextResponse.json(clientCheckout(await checkout(db,actor,await body())));
  if(path==='stock' && method==='GET')return NextResponse.json(await stock(db));
  if(path==='tax' && method==='GET')return NextResponse.json((await query(db.client,"SELECT value FROM settings WHERE key='tax_bps'")).rows[0]);
  if(parts[0]==='invoices' && parts.length===2 && method==='GET') {
   const inv=(await query(db.client,`SELECT i.*,s.customer,s.subtotal_cents,s.discount_cents,s.tax_bps,s.tax_cents,s.total_cents,p.method,p.tendered_cents,p.change_cents,p.reference FROM invoices i JOIN sales s ON s.id=i.sale_id JOIN payment_attempts p ON p.id=i.payment_id WHERE i.id=?`,[parts[1]])).rows[0];
   if(!inv)throw new AppError(404,'Factura no encontrada');
   return NextResponse.json({...inv,items:(await query(db.client,'SELECT product_name,variant_name,quantity,unit_price_cents FROM sale_items WHERE sale_id=?',[inv.sale_id])).rows});
  }
  if(path==='invoices' && method==='GET' && request.nextUrl.searchParams.has('page'))return NextResponse.json(await invoicePage(db,request.nextUrl.searchParams));
  if(path==='invoices' && method==='GET')return NextResponse.json((await query(db.client,'SELECT i.*,s.total_cents,s.customer FROM invoices i JOIN sales s ON s.id=i.sale_id ORDER BY i.number DESC LIMIT 100')).rows);
  // Everything below this boundary requires an administrator, including reads.
  await assertActor(db.client,actor,true);
  if(parts[0]==='invoices' && parts[2]==='void' && parts.length===3 && method==='POST')return NextResponse.json(await voidInvoice(db,actor,parts[1],await body()));
  if(path==='zero-waste'&&method==='GET')return NextResponse.json(await wasteOverview(db,actor));
  if(path==='zero-waste/approve'&&method==='POST')return NextResponse.json(await approveWastePromotion(db,actor,await body()));
  if(path==='zero-waste/settings'&&method==='PUT')return NextResponse.json(await saveWasteSettings(db,actor,await body()));
  if(path==='zero-waste/discard'&&method==='POST')return NextResponse.json(await discardWaste(db,actor,await body()));
  if(parts[0]==='zero-waste'&&parts[1]==='promotions'&&parts.length===3&&method==='PUT')return NextResponse.json(await setWastePromotionState(db,actor,parts[2],await body()));
  if(path==='settings/institution' && method==='GET')return NextResponse.json(await institution(db));
  if(path==='settings/institution' && method==='PUT')return NextResponse.json(await setInstitution(db,actor,await body()));
  if(path==='variants' && method==='POST')return NextResponse.json(await saveVariant(db,actor,await body()),{status:201});
  if(parts[0]==='variants' && parts.length===2 && method==='PUT')return NextResponse.json(await saveVariant(db,actor,await body(),parts[1]));
  if(path==='ingredients' && method==='POST')return NextResponse.json(await saveIngredient(db,actor,await body()),{status:201});
  if(parts[0]==='ingredients' && parts.length===2 && method==='PUT')return NextResponse.json(await saveIngredient(db,actor,await body(),parts[1]));
  if(parts[0]==='users' && parts.length===2 && method==='PUT')return NextResponse.json(await updateUser(db,actor,parts[1],await body()));
  if(parts[0]==='users' && parts[2]==='password' && method==='PUT')return NextResponse.json(await resetPassword(db,actor,parts[1],await body()));
  if(path==='movements' && method==='GET' && request.nextUrl.searchParams.has('page'))return NextResponse.json(await movementsPage(db,request.nextUrl.searchParams));
  if(path==='dashboard' && method==='GET')return NextResponse.json(await dashboard(db));
  if(path==='products' && method==='GET')return NextResponse.json(await catalog(db,true));
  if(path==='products' && method==='POST')return NextResponse.json(await saveProduct(db,actor,await body()),{status:201});
  if(parts[0]==='products' && parts.length===2 && method==='PUT')return NextResponse.json(await saveProduct(db,actor,await body(),parts[1]));
  if(parts[0]==='products' && parts.length===2 && method==='DELETE')return NextResponse.json(await deactivateProduct(db,actor,parts[1]));
  if(path==='categories' && method==='GET')return NextResponse.json((await query(db.client,'SELECT * FROM categories ORDER BY name')).rows);
  if(path==='inventory/intake' && method==='POST')return NextResponse.json(await intake(db,actor,await body()),{status:201});
  if(path==='inventory/output' && method==='POST')return NextResponse.json(await adjustStock(db,actor,await body()));
  if(path==='recipes' && method==='PUT')return NextResponse.json(await saveRecipe(db,actor,await body()));
  if(path==='recipes' && method==='GET')return NextResponse.json((await query(db.client,'SELECT * FROM recipes ORDER BY variant_id')).rows);
  if(path==='batches' && method==='GET')return NextResponse.json((await query(db.client,'SELECT * FROM inventory_batches ORDER BY expires_on,id')).rows);
  if(path==='movements' && method==='GET')return NextResponse.json((await query(db.client,'SELECT * FROM inventory_movements ORDER BY created_at DESC LIMIT 100')).rows);
  if(path==='settings/tax' && method==='PUT')return NextResponse.json(await setTax(db,actor,await body()));
  if(path==='admin/promotions' && method==='GET')return NextResponse.json(await promotions(db));
  if(path==='admin/promotions' && method==='POST')return NextResponse.json(await savePromotion(db,actor,await body()));
  if(parts[0]==='admin' && parts[1]==='promotions' && parts.length===3 && method==='PUT')return NextResponse.json(await savePromotion(db,actor,await body(),parts[2]));
  if(path==='users' && method==='GET')return NextResponse.json((await query(db.client,'SELECT id,username,role,active,must_change_password FROM users ORDER BY username')).rows);
  if(path==='users' && method==='POST') {
   const input=z.object({username:z.string().regex(/^[a-z0-9._-]{3,60}$/),password:z.string().min(12).max(128),role:z.enum(['admin','cashier'])}).strict().parse(await body());
   const passwordHash=await hashPassword(input.password),id=uid();
   await write(db,async tx=>{await assertActor(tx,actor,true);await query(tx,'INSERT INTO users(id,username,password_hash,role,active,must_change_password) VALUES(?,?,?,?,1,1)',[id,input.username,passwordHash,input.role]);await audit(tx,actor,'user.created',id,{role:input.role});});return NextResponse.json({id},{status:201});
  }
  throw new AppError(404,'Ruta no encontrada');
 }catch(error) {
  if(error instanceof ZodError)return NextResponse.json({error:'Datos inválidos',issues:error.issues.map(i=>({path:i.path,message:i.message}))},{status:422});
  if(error instanceof AppError)return NextResponse.json({error:error.message},{status:error.status,headers:error.status===429?{'Retry-After':'60'}:undefined});
  const code=String((error as {code?:string})?.code||'');
  if(code.startsWith('SQLITE_CONSTRAINT_UNIQUE'))return NextResponse.json({error:'Ya existe un registro con esos datos. Revise el nombre de variante o usuario.'},{status:409});
  if(code.startsWith('SQLITE_CONSTRAINT'))return NextResponse.json({error:'Revise los valores y las referencias del registro; no se guardaron los cambios.'},{status:422});
  return NextResponse.json({error:'No se pudo completar la operación. Revise los datos e intente de nuevo.'},{status:500});
 }
}
export const GET=handle;export const POST=handle;export const PUT=handle;export const DELETE=handle;
