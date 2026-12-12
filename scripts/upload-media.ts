import{readFileSync,existsSync,mkdirSync,writeFileSync}from'node:fs';import{createHash}from'node:crypto';import{put}from'@vercel/blob';import{getDb,query,write}from'../src/lib/db';
type Medium={id:string;url:string;sha256:string;productId:string|null};
const manifest=JSON.parse(readFileSync('docs/MEDIA_MANIFEST.json','utf8')) as {media:Medium[]},execute=process.argv.includes('--execute');
if(!execute){console.log('Simulación: '+manifest.media.length+' archivos WebP. No se creó ningún recurso. Fase remota autorizada: --execute y MEDIA_PUBLICATION_AUTHORIZED=1.');process.exit(0);}
if(process.env.MEDIA_PUBLICATION_AUTHORIZED!=='1'||!process.env.BLOB_READ_WRITE_TOKEN)throw new Error('Se requieren autorización y token Blob privados');
const verified=manifest.media.map(m=>{const bytes=readFileSync('public'+m.url);if(createHash('sha256').update(bytes).digest('hex')!==m.sha256)throw new Error('Hash modificado: '+m.id);return {m,bytes};});
const db=getDb();const logPath='.local/blob-upload-log.json';mkdirSync('.local',{recursive:true});const log=existsSync(logPath)?JSON.parse(readFileSync(logPath,'utf8')) as Record<string,{sha256:string;url:string}>:{};
try{await query(db.client,'SELECT key FROM settings LIMIT 1');for(const {m,bytes}of verified){if(log[m.id]?.sha256===m.sha256)continue;const blob=await put(`rosinelda/${m.id}-${m.sha256.slice(0,12)}.webp`,bytes,{access:'public',contentType:'image/webp',addRandomSuffix:true});log[m.id]={sha256:m.sha256,url:blob.url};writeFileSync(logPath,JSON.stringify(log,null,2));}
 await write(db,async tx=>{for(const m of manifest.media){const url=log[m.id].url;if(m.productId)await query(tx,'UPDATE products SET image_url=? WHERE id=?',[url,m.productId]);else await query(tx,'INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',['media_'+m.id,url]);}});console.log('Carga y asignación completadas; registro local reanudable guardado sin secretos.');
}finally{db.client.close();}
