import { createClient, type Client, type InValue, type Transaction } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
export type Database = ReturnType<typeof makeDatabase>;
export function makeDatabase(url: string, authToken?: string) {
  const client = createClient({url,authToken,intMode:'number'});
  return {client,orm:drizzle(client,{schema})};
}
export function databaseUrl(env: NodeJS.ProcessEnv = process.env) {
  const url = env.TURSO_DATABASE_URL;
  if(env.LOCAL_PRODUCTION_PREVIEW==='1'&&env.VERCEL)throw new Error('Local preview is forbidden on Vercel');
  const preview=env.LOCAL_PRODUCTION_PREVIEW==='1'&&!env.VERCEL&&url?.startsWith('file:');
  if (env.NODE_ENV === 'production' && !preview && (!url?.startsWith('libsql://') || !env.TURSO_AUTH_TOKEN)) throw new Error('Production requires an explicit Turso libsql:// URL and token');
  if (url && !url.startsWith('file:') && !url.startsWith('libsql://')) throw new Error('Unsupported database protocol');
  return url || 'file:.local/rosinelda.db';
}
let singleton: Database | undefined;
export function getDb() {
  if (!singleton) {
    const url=databaseUrl();
    if(url.startsWith('file:') && url!=='file::memory:') mkdirSync(dirname(url.slice(5)),{recursive:true});
    singleton=makeDatabase(url,process.env.TURSO_AUTH_TOKEN);
  }
  return singleton;
}
export type SqlExecutor = Pick<Client,'execute'> | Pick<Transaction,'execute'>;
export const query = (db:SqlExecutor,sql:string,args:InValue[] = []) => db.execute({sql,args});
export async function write<T>(db:Database,fn:(tx:Transaction)=>Promise<T>):Promise<T> {
  // Retry only lock acquisition; never replay a committed or ambiguous transaction.
  let tx:Transaction|undefined;
  for(let attempt=0;attempt<8;attempt++){
    try {tx=await db.client.transaction('write');break;}
    catch(error){if(!['SQLITE_BUSY','SQLITE_LOCKED'].includes(String((error as {code?:string}).code)) || attempt===7)throw error;await new Promise(resolve=>setTimeout(resolve,10*2**attempt));}
  }
  if(!tx)throw new Error('Could not acquire transaction');
  try { const result=await fn(tx); await tx.commit(); return result; }
  catch(error) { await tx.rollback(); throw error; }
  finally {tx.close();}
}
