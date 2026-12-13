export async function generateMetadata({params}:{params:Promise<{section:string}>}){const {section}=await params;return{title:({catalogo:'Catálogo',inventario:'Inventario',promociones:'Promociones',usuarios:'Usuarios'} as Record<string,string>)[section]||'Administración'};}
import {notFound} from 'next/navigation';
import {requirePageActor} from '@/lib/auth/session';
import {getDb,query} from '@/lib/db';import {catalog,stock} from '@/lib/services/catalog';
import {promotions} from '@/lib/services/operations';import {Workbench} from '@/components/workbench';
import {readFileSync,existsSync} from 'node:fs';
export default async function Section({params}:{params:Promise<{section:string}>}){
 await requirePageActor(true);const {section}=await params;if(!['catalogo','inventario','promociones','usuarios'].includes(section))notFound();const db=getDb();
 const data=section==='catalogo'?await catalog(db,true):section==='inventario'?await stock(db):section==='promociones'?await promotions(db):(await query(db.client,'SELECT id,username,role,active,must_change_password FROM users ORDER BY username')).rows;
 const ingredients=(await query(db.client,'SELECT * FROM ingredients ORDER BY name')).rows;
 const options=section==='catalogo'?(await query(db.client,'SELECT id,name FROM categories ORDER BY name')).rows.map(r=>({id:String(r.id),name:String(r.name)})):ingredients.map(r=>({id:String(r.id),name:String(r.name)}));
 const batchRows=section==='inventario'?(await query(db.client,'SELECT b.*,i.name ingredient_name,i.unit FROM inventory_batches b JOIN ingredients i ON i.id=b.ingredient_id ORDER BY b.expires_on,b.id')).rows:[];
 const batches=batchRows.map(b=>({id:String(b.id),name:`${b.ingredient_name} · ${b.label} · ${b.expires_on}`}));
 const products=section==='catalogo'?ingredients.map(i=>({id:String(i.id),name:`${i.name} (${i.unit})`})):(await query(db.client,'SELECT id,name FROM products ORDER BY name')).rows.map(r=>({id:String(r.id),name:String(r.name)}));
 const manifest=existsSync('docs/MEDIA_MANIFEST.json')?JSON.parse(readFileSync('docs/MEDIA_MANIFEST.json','utf8')):{media:[]};
 return <Workbench section={section} data={JSON.parse(JSON.stringify(data))} options={options} batches={batches} extra={{recipes:section==='catalogo'?(await query(db.client,'SELECT * FROM recipes')).rows:[],products,batchRows,media:manifest.media.filter((m:{kind:string})=>m.kind==='product').map((m:{url:string;name:string})=>({id:m.url,name:m.name}))}}/>;
}
