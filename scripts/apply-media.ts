import{readFileSync}from'node:fs';import{getDb,query,write}from'../src/lib/db';
if(process.env.NODE_ENV==='production'&&process.env.LOCAL_PRODUCTION_PREVIEW!=='1')throw new Error('Apply local media only in authorized local preview');
const manifest=JSON.parse(readFileSync('docs/MEDIA_MANIFEST.json','utf8'));const db=getDb();
try{await write(db,async tx=>{for(const m of manifest.media.filter((r:{kind:string})=>r.kind==='product'))await query(tx,"UPDATE products SET image_url=? WHERE id=? AND (image_url IS NULL OR image_url='' OR image_url LIKE '/media/%')",[m.url,m.productId]);});console.log('Imágenes locales asignadas a productos demo; URLs existentes de Blob conservadas');}finally{db.client.close();}
