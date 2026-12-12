import { randomBytes,createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { type Database,query,write } from '../db';
import { users } from '../db/schema';
import { AppError,now,uid,type Actor } from '../services/common';
import { verifyPassword } from './password';
import { publicDemo } from './demo';
const digest=(token:string)=>createHash('sha256').update(token).digest('hex');
export async function login(db:Database,username:string,password:string,network?:string) {
 const account=digest(username.toLowerCase()+(publicDemo()?':'+(network||'local'):''));
 const token=randomBytes(32).toString('hex'); const expires=Date.now()+(publicDemo()?2:8)*60*60*1000;
 // Account-based limiter persists across processes; no client-controlled role.
 const r=await query(db.client,'SELECT blocked_until FROM login_attempts WHERE id=?',[account]);
 if(Number(r.rows[0]?.blocked_until || 0)>Date.now()) throw new AppError(429,'Demasiados intentos. Espere 15 minutos');
 const user=await db.orm.select().from(users).where(eq(users.username,username)).get();
 // Fixed dummy hash prevents cheap username enumeration.
 const dummy='scrypt$0123456789abcdef0123456789abcdef$'+ '00'.repeat(64);
 const valid=await verifyPassword(password,user?.passwordHash || dummy);
 if(!valid || !user?.active) {
  await write(db,tx=>query(tx,`INSERT INTO login_attempts(id,failures,blocked_until) VALUES(?,1,0) ON CONFLICT(id) DO UPDATE SET failures=CASE WHEN blocked_until>0 AND blocked_until<? THEN 1 ELSE failures+1 END, blocked_until=CASE WHEN failures>=4 AND (blocked_until=0 OR blocked_until>?) THEN ? ELSE 0 END`,[account,Date.now(),Date.now(),Date.now()+900000]));
  throw new AppError(401,'Usuario o contraseña incorrectos');
 }
 await write(db,async tx=>{
  await query(tx,'DELETE FROM login_attempts WHERE id=?',[account]);
  await query(tx,'DELETE FROM sessions WHERE expires_at<?',[Date.now()]);
  await query(tx,'INSERT INTO sessions(id,user_id,expires_at,created_at) VALUES(?,?,?,?)',[digest(token),user.id,expires,Date.now()]);
  await query(tx,'INSERT INTO audit_events(id,actor_id,action,entity_id,details,created_at) VALUES(?,?,?,?,?,?)',[uid(),user.id,'login',user.id,'{}',now()]);
 });
 return {token,expires,actor:{id:user.id,role:user.role,...(user.mustChangePassword?{mustChangePassword:true}:{})} satisfies Actor};
}
export async function authenticate(db:Database,token:string|undefined):Promise<Actor|null> {
 if(!token || !/^[a-f0-9]{64}$/.test(token)) return null;
 const r=await query(db.client,'SELECT u.id,u.role,u.must_change_password FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>? AND u.active=1',[digest(token),Date.now()]);
 const u=r.rows[0];return u ? {id:String(u.id),role:u.role as Actor['role'],...(u.must_change_password?{mustChangePassword:true}:{})} : null;
}
export async function logout(db:Database,token:string) {await write(db,tx=>query(tx,'DELETE FROM sessions WHERE id=?',[digest(token)]));}
