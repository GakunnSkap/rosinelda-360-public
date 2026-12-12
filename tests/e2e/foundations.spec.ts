import { test,expect } from '@playwright/test';
const origin='http://127.0.0.1:3103';
async function signIn(page:import('@playwright/test').Page,user:string){await page.goto('/login');await page.getByLabel('Usuario',{exact:true}).fill(user);await page.getByLabel('Contraseña',{exact:true}).fill('RosineldaDemo2026!');await page.getByRole('button',{name:'Iniciar sesión'}).click();await expect(page).toHaveURL(user==='admin.demo'?/\/admin$/:/\/pos$/);}
async function preparePayment(page:import('@playwright/test').Page){await page.getByRole('button',{name:'Revisar venta',exact:false}).click();await page.getByRole('button',{name:'Cotizar y revisar',exact:true}).click();await expect(page.getByRole('button',{name:/Confirmar pago/})).toBeVisible();}
test('catálogo persistente, navegación móvil y acceso protegido',async({page,request})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/menu');await expect(page.getByRole('heading',{name:'Copa Rosinelda',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 await page.screenshot({path:'.audit/task-003-menu-mobile.png',fullPage:true});
 await page.goto('/pos');await expect(page).toHaveURL(/\/login$/);expect((await request.post('/api/checkout',{headers:{Origin:origin},data:{}})).status()).toBe(401);
});
test('cajero vende, ve factura y no administra; sesión HttpOnly y logout',async({page})=>{
 await signIn(page,'cajero.demo');
 const cookies=await page.context().cookies();expect(cookies.find(c=>c.name==='rosinelda_session')?.httpOnly).toBe(true);expect(cookies.find(c=>c.name==='rosinelda_session')?.sameSite).toBe('Lax');
 await page.getByRole('button',{name:'Agregar Copa Rosinelda',exact:true}).click();await preparePayment(page);await page.getByRole('button',{name:/Confirmar pago/}).click();await expect(page.getByRole('status')).toContainText('Venta registrada');await page.getByRole('link',{name:'Ver factura',exact:true}).click();await expect(page.getByRole('heading',{name:/Factura INT-/})).toBeVisible();await expect(page.getByRole('button',{name:'Anular factura'})).toHaveCount(0);
 const denied=await page.request.post('/api/products',{headers:{Origin:origin},data:{name:'Prohibido',categoryId:'copas',priceCents:1}});expect(denied.status()).toBe(403);
 const csrf=await page.request.post('/api/checkout',{headers:{Origin:'https://foreign.invalid'},data:{}});expect(csrf.status()).toBe(403);
 await page.goto('/admin/usuarios');await expect(page).toHaveURL(/\/pos$/);
 await page.getByRole('button',{name:'Salir',exact:true}).click();await expect(page).toHaveURL(/\/login$/);expect((await page.request.get('/api/session')).status()).toBe(401);
});
test('administrador CRUD, sincronización pública y navegación',async({page})=>{
 await signIn(page,'admin.demo');const name='Prueba demo '+Date.now();
 const response=await page.request.post('/api/products',{headers:{Origin:origin},data:{name,categoryId:'copas',priceCents:425,variantName:'Prueba',active:true}});expect(response.status()).toBe(201);const product=await response.json();
 await page.goto('/menu');await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
 const del=await page.request.delete('/api/products/'+product.id,{headers:{Origin:origin}});expect(del.status()).toBe(200);await page.reload();await expect(page.getByRole('heading',{name,exact:true})).toHaveCount(0);
 for(const path of ['/admin','/admin/catalogo','/admin/inventario','/admin/facturas','/admin/promociones','/admin/usuarios']) {await page.goto(path);await expect(page.locator('h1')).toBeVisible();}
 await page.goto('/pos');await page.screenshot({path:'.audit/task-003-pos-desktop.png',fullPage:true});
});
test('una respuesta perdida se recupera reutilizando la misma clave sin duplicar factura',async({page})=>{
 await signIn(page,'cajero.demo');let first=true;const keys:string[]=[];const invoiceIds:string[]=[];
 await page.route('**/api/checkout',async route=>{
  keys.push(route.request().postDataJSON().idempotencyKey);
  if(first){first=false;const response=await route.fetch();invoiceIds.push((await response.json()).invoiceId);await route.abort('failed');}
  else {const response=await route.fetch();invoiceIds.push((await response.json()).invoiceId);await route.fulfill({response});}
 });
 await page.getByRole('button',{name:'Agregar Copa Rosinelda',exact:true}).click();await preparePayment(page);await page.getByRole('button',{name:/Confirmar pago/}).click();await expect(page.getByText('El resultado no se confirmó.',{exact:false})).toBeVisible();await expect(page.getByRole('button',{name:'Efectivo',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Reintentar mismo pago',exact:true}).click();await expect(page.getByRole('status')).toContainText('Venta registrada');expect(keys).toHaveLength(2);expect(keys[0]).toBe(keys[1]);expect(invoiceIds[0]).toBe(invoiceIds[1]);
});
