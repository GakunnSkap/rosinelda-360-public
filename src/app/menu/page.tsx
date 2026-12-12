import { ProductImage } from '@/components/product-image';
import { getDb } from '@/lib/db';
import { catalog } from '@/lib/services/catalog';
import { money } from '@/lib/money';
export default async function Menu(){const items=await catalog(getDb());const categories=[...new Set(items.map(p=>p.category))];return <><p className="muted">Sabores para compartir</p><h1>El menú de Rosinelda</h1><p>Catálogo de demostración. Los precios mostrados son de prueba; IVA calculado al vender.</p>{categories.map(c=><section className="section" key={c}><h2>{c}</h2><div className="grid">{items.filter(p=>p.category===c).map(p=><article className="menu-item" key={p.id}><ProductImage src={p.imageUrl} name={p.name}/><h3>{p.name}</h3><span className="muted">{p.variant}</span><span className="price">{money(p.priceCents)}</span></article>)}</div></section>)}{!items.length&&<p>No hay productos activos.</p>}</>;}
