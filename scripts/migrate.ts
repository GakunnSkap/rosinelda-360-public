import { migrate } from 'drizzle-orm/libsql/migrator';
import { getDb } from '../src/lib/db';
const db=getDb();
try { await db.client.execute('PRAGMA foreign_keys=ON'); if(!process.env.TURSO_DATABASE_URL || process.env.TURSO_DATABASE_URL.startsWith('file:'))await db.client.execute('PRAGMA journal_mode=WAL'); await migrate(db.orm,{migrationsFolder:'./drizzle'}); console.log('Migraciones aplicadas'); } finally {db.client.close();}
