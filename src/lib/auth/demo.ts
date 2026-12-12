import { createHash } from 'node:crypto';
import { query,write,type Database } from '../db';
import { AppError } from '../services/common';
export const publicDemo=()=>process.env.EVALUATION_DEMO_MODE==='1';
export function protectDemoIdentity(){if(publicDemo())throw new AppError(403,'Las cuentas de la demo pública están protegidas. Contacte al responsable para administrar accesos.');}
export function networkSubject(headers:Headers){return process.env.VERCEL ? (headers.get('x-forwarded-for')||'unknown').split(',')[0].trim().slice(0,100) : 'local';}
// Durable atomic fixed window: shared by serverless instances. No raw IP retained.
export async function limitRequest(db:Database,subject:string,bucket:string,limit:number,windowMs=60000){
 const key=createHash('sha256').update(bucket+':'+subject).digest('hex'),time=Date.now(),window=Math.floor(time/windowMs)*windowMs;
 await write(db,async tx=>{
  await query(tx,'DELETE FROM request_limits WHERE expires_at<?',[time]);
  const r=await query(tx,`INSERT INTO request_limits(id,window_start,hits,expires_at) VALUES(?,?,1,?) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN window_start=? THEN hits+1 ELSE 1 END,window_start=excluded.window_start,expires_at=excluded.expires_at RETURNING hits`,[key,window,window+windowMs,window]);
  if(Number(r.rows[0].hits)>limit)throw new AppError(429,'Límite temporal de la demo. Espere un minuto y vuelva a intentar.');
 });
}
