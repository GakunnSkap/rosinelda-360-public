import {test,expect} from '@playwright/test';
test('juror guide links real modules without automatic mutations and Zero Waste separates projections',async({page})=>{
 await page.goto('/login');await page.getByRole('button',{name:'Usar administrador',exact:true}).click();await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await expect(page).toHaveURL(/\/admin$/);
 await expect(page.locator('.dashboard-focus')).toContainText('potencialmente aprovechables');
 const writes:string[]=[];page.on('request',r=>{if(r.method()!=='GET'&&r.method()!=='HEAD')writes.push(r.url());});
 await page.getByRole('button',{name:'Recorrido de 2 minutos',exact:true}).click();await page.locator('.juror-steps').getByRole('link',{name:/2. Detecta una oportunidad/}).click();await expect(page).toHaveURL(/zero-waste$/);await expect(page.locator('.zw-story')).toContainText('Resultado registrado');await expect(page.locator('.zw-story')).toContainText('Beneficio bruto estimado');
 const slider=page.getByLabel('Descuento propuesto',{exact:true});await slider.press('End');await expect(page.locator('.zw-story')).toContainText('revisar margen');expect(writes).toEqual([]);
 await page.getByRole('button',{name:'Descartar guía de evaluación'}).click();await expect(page.locator('.juror-guide')).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
