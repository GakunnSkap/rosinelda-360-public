import { NextRequest,NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { currentActor } from '@/lib/auth/session';
import { getDb } from '@/lib/db';
import { assertActor,AppError,audit,uid } from '@/lib/services/common';
import { validateImage,IMAGE_LIMIT } from '@/lib/services/media';
import { protectDemoIdentity } from '@/lib/auth/demo';
export const runtime='nodejs';
export async function POST(request:NextRequest){try{
 protectDemoIdentity();const actor=await currentActor();if(!actor)throw new AppError(401,'Inicie sesión');await assertActor(getDb().client,actor,true);
 const origin=request.headers.get('origin');if(!origin||new URL(origin).host!==request.headers.get('host'))throw new AppError(403,'Origen no permitido');
 if(!process.env.BLOB_READ_WRITE_TOKEN||process.env.MEDIA_PUBLICATION_AUTHORIZED!=='1')throw new AppError(503,'Carga remota pendiente de autorización y configuración de Blob');
 const reader=request.body?.getReader();if(!reader)throw new AppError(422,'Seleccione una imagen');let size=0;const chunks:Uint8Array[]=[];
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>IMAGE_LIMIT+65536){await reader.cancel();throw new AppError(413,'La imagen supera 4 MB');}chunks.push(value);}
 const form=await new Response(Buffer.concat(chunks)).formData();const file=form.get('file');if(!(file instanceof File))throw new AppError(422,'Seleccione una imagen');
 const bytes=await validateImage(new Uint8Array(await file.arrayBuffer()),file.type);
 const blob=await put(`products/${uid()}.webp`,bytes,{access:'public',contentType:'image/webp',addRandomSuffix:true});
 await audit(getDb().client,actor,'media.upload',blob.pathname,{bytes:bytes.length});return NextResponse.json({url:blob.url});
 }catch(e){return NextResponse.json({error:e instanceof AppError?e.message:'No se pudo cargar la imagen'},{status:e instanceof AppError?e.status:500});}}
