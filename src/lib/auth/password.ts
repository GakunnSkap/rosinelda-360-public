import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt=promisify(scryptCb);
export async function hashPassword(password:string) {
 const salt=randomBytes(16).toString('hex');
 const hash=await scrypt(password,salt,64) as Buffer;
 return `scrypt$${salt}$${hash.toString('hex')}`;
}
export async function verifyPassword(password:string,encoded:string) {
 const [algorithm,salt,value]=encoded.split('$');
 if(algorithm!=='scrypt' || !salt || !value)return false;
 const derived=await scrypt(password,salt,64) as Buffer;const expected=Buffer.from(value,'hex');
 return expected.length===derived.length && timingSafeEqual(expected,derived);
}
