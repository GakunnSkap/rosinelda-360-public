export const metadata={title:'Configuración'};
import {requirePageActor} from '@/lib/auth/session';import {getDb,query} from '@/lib/db';import {institution} from '@/lib/services/operations';import {Settings} from '@/components/settings';
export default async function Configuration(){await requirePageActor(true);const db=getDb();return <Settings institution={await institution(db)} taxBps={Number((await query(db.client,"SELECT value FROM settings WHERE key='tax_bps'")).rows[0]?.value||0)}/>;}
