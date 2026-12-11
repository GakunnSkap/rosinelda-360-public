import { notFound } from 'next/navigation';
import { requirePageActor } from '@/lib/auth/session';
import { getDb,query } from '@/lib/db';
import { catalog,stock } from '@/lib/services/catalog';
import { Workbench } from '@/components/workbench';
export default async function Section({params}:{params:Promise<{section:string}>}) {
 await requirePageActor(true);const {section}=await params;
 if(!['catalogo','inventario','promociones','usuarios'].includes(section))notFound();
 const db=getDb();
 const data=section==='catalogo'?await catalog(db,true):section==='inventario'?await stock(db):section==='promociones'?(await query(db.client,'SELECT id,title,description,active FROM promotions')).rows:(await query(db.client,'SELECT id,username,role,active FROM users')).rows;
 const options=(await query(db.client,section==='catalogo'?'SELECT id,name FROM categories': 'SELECT id,name FROM ingredients')).rows.map(r=>({id:String(r.id),name:String(r.name)}));
 const batches=section==='inventario'?(await query(db.client,'SELECT b.id,b.label,i.name FROM inventory_batches b JOIN ingredients i ON i.id=b.ingredient_id ORDER BY b.expires_on')).rows.map(b=>({id:String(b.id),name:`${b.name} · ${b.label}`})):[];
 return <Workbench section={section} data={JSON.parse(JSON.stringify(data))} options={options} batches={batches}/>;
}
