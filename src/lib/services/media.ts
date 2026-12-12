import sharp from 'sharp';
import { AppError } from './common';
export const IMAGE_LIMIT=4*1024*1024;
export const IMAGE_TYPES=['image/jpeg','image/png','image/webp','image/avif'];
export async function validateImage(bytes:Uint8Array,type:string){
 if(!IMAGE_TYPES.includes(type)||!bytes.length||bytes.length>IMAGE_LIMIT)throw new AppError(422,'Use JPEG, PNG, WebP o AVIF de hasta 4 MB');
 try{const image=sharp(bytes,{limitInputPixels:20000000,animated:false});const meta=await image.metadata();const expected:Record<string,string>={'image/jpeg':'jpeg','image/png':'png','image/webp':'webp','image/avif':'heif'};
 if(meta.format!==expected[type]||!meta.width||!meta.height||meta.width<100||meta.height<100||(meta.pages||1)>1)throw new Error('Invalid image');
 return await image.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:84}).toBuffer();
 }catch{throw new AppError(422,'El archivo no es una imagen válida de al menos 100 × 100 px');}
}
