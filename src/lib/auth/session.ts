import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb } from '../db';
import { authenticate } from './service';
export const COOKIE='rosinelda_session';
export async function currentActor(){return authenticate(getDb(),(await cookies()).get(COOKIE)?.value);}
export async function requirePageActor(admin=false){
 const actor=await currentActor();if(!actor)redirect('/login');if(actor.mustChangePassword)redirect('/cambiar-clave');if(admin && actor.role!=='admin')redirect('/pos');return actor;
}
