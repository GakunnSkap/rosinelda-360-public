// Optional local preparation only. No database writes or original Drive files.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const manifest=JSON.parse(await readFile('docs/MEDIA_MANIFEST.json','utf8'));
await mkdir('public/media',{recursive:true});
for(const item of manifest.media){
 if(!item.publishedUrl)continue;
 const u=new URL(item.publishedUrl);
 if(u.protocol!=='https:'||!u.hostname.endsWith('.public.blob.vercel-storage.com'))throw Error('Only authorized Blob derivatives');
 if(!/^[a-z0-9-]+$/.test(item.id))throw Error('Invalid asset identifier');
 const r=await fetch(u);if(!r.ok)throw Error('Blob derivative unavailable: '+item.id);
 await writeFile('public/media/'+item.id+'.webp',Buffer.from(await r.arrayBuffer()));
}
await sharp('public/media/logo-oficial.webp').resize(192,192,{fit:'contain',background:'white'}).png().toFile('public/icon.png');
await sharp('public/media/logo-oficial.webp').resize(180,180,{fit:'contain',background:'white'}).png().toFile('public/apple-icon.png');
await sharp('public/media/hero-waffles.webp').resize(1200,630,{fit:'cover'}).jpeg({quality:82}).toFile('public/og-rosinelda.jpg');
console.log('Published derivatives restored locally; excluded from Git. No database writes.');
