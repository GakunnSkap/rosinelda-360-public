import { randomUUID } from 'node:crypto';
import { query, type SqlExecutor } from '../db';
export type Actor={id:string;role:'admin'|'cashier';mustChangePassword?:boolean};
export class AppError extends Error { constructor(public status:number,message:string){super(message);} }
export async function assertActor(db:SqlExecutor,actor:Actor,admin=false,allowPasswordChange=false) {
  const r=await query(db,'SELECT role,active,must_change_password FROM users WHERE id=?',[actor.id]);
  if(!r.rows[0]?.active || r.rows[0].role!==actor.role) throw new AppError(401,'Sesión no válida');
  if(r.rows[0]?.must_change_password&&!allowPasswordChange)throw new AppError(403,'Debe cambiar su contraseña antes de operar');
  if(admin && actor.role!=='admin') throw new AppError(403,'Requiere administrador');
}
export const uid=()=>randomUUID();
export const now=()=>new Date().toISOString();
export function localDay(date=new Date()) {
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guayaquil',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const get=(key:string)=>parts.find(p=>p.type===key)!.value;
 return `${get('year')}-${get('month')}-${get('day')}`;
}
export async function audit(tx:SqlExecutor,actor:Actor,action:string,entity:string,details:unknown={}) {
 await query(tx,'INSERT INTO audit_events(id,actor_id,action,entity_id,details,created_at) VALUES(?,?,?,?,?,?)',[uid(),actor.id,action,entity,JSON.stringify(details),now()]);
}
