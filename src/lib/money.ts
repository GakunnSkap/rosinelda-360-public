export const money=(cents:number)=>new Intl.NumberFormat('es-EC',{style:'currency',currency:'USD'}).format(cents/100);
export function parseMoney(value:string){if(!/^\d{1,7}(\.\d{1,2})?$/.test(value))throw new Error('Use un importe positivo con hasta dos decimales');const [whole,fraction='']=value.split('.');return Number(whole)*100+Number(fraction.padEnd(2,'0'));}
