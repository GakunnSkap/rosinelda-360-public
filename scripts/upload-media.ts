import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{put}from'@vercel/blob';import{getDb,query,write}from'../src/lib/db';
const manifest=JSON.parse(readFileSync('docs/MEDIA_MANIFEST.json','utf8'));const execute=process.argv.includes('--execute');
if(!execute){console.log('Simulación: '+manifest.media.length+' archivos WebP. No se creó ningún recurso. Para fase remota autorizada: --execute y MEDIA_PUBLICATION_AUTHORIZED=1');process.exit(0);}
if(process.env.MEDIA_PUBLICATION_AUTHORIZED!=='1'||!process.env.BLOB_READ_WRITE_TOKEN)throw new Error('Se requieren autorización explícita y token Blob; no comparta secretos por chat');
const urls:{url:string;productId:string|null;id:string}[]=[];
for(const m of manifest.media){const bytes=readFileSync('public'+m.url);if(createHash('sha256').update(bytes).digest('hex')!==m.sha256)throw new Error('Hash de medio modificado: '+m.id);const b=await put(`rosinelda/${m.id}.webp`,bytes,{access:'public',contentType:'image/webp',addRandomSuffix:true});urls.push({url:b.url,productId:m.productId,id:m.id});}
const db=getDb();try{await write(db,async tx=>{for(const m of urls){if(m.productId)await query(tx,'UPDATE products SET image_url=? WHERE id=?',[m.url,m.productId]);else await query(tx,'INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',['media_'+m.id,m.url]);}});}finally{db.client.close();}
console.log('Carga y asignación completadas; guarde el registro de URLs de Blob en el manifiesto autorizado.');
