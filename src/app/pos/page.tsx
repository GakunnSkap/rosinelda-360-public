import {flavorInsights} from '@/lib/services/zero-waste';
import { getDb,query } from '@/lib/db';
import { requirePageActor } from '@/lib/auth/session';
import { catalog } from '@/lib/services/catalog';
import { Pos } from '@/components/pos';
export default async function PosPage(){await requirePageActor();const db=getDb();const rate=(await query(db.client,"SELECT value FROM settings WHERE key='tax_bps'")).rows[0];return <Pos dailyPick={(await flavorInsights(db)).dailyPick} products={await catalog(db)} taxBps={Number(rate?.value||0)}/>;}
