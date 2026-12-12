import { getDb } from '../src/lib/db';
import { seed } from './seed';
if(process.argv[2]!=='--initialize-empty-demo'||!process.env.REMOTE_DEMO_DATABASE_URL||process.env.REMOTE_DEMO_DATABASE_URL!==process.env.TURSO_DATABASE_URL)throw new Error('Explicit matching remote database URL required');
const db=getDb();try{await seed(db,{url:process.env.REMOTE_DEMO_DATABASE_URL,ack:'INITIALIZE_EMPTY_DEMO_DATABASE'});console.log('Dedicated empty remote demo initialized; no reset endpoint created.');}finally{db.client.close();}
