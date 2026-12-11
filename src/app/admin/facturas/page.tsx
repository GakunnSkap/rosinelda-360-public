import Link from 'next/link';
import { getDb,query } from '@/lib/db';
import { requirePageActor } from '@/lib/auth/session';
import { money } from '@/lib/money';
export default async function Invoices(){await requirePageActor();const rows=(await query(getDb().client,'SELECT i.*,s.total_cents,s.customer FROM invoices i JOIN sales s ON s.id=i.sale_id ORDER BY i.number DESC LIMIT 100')).rows;return <><h1>Facturas internas</h1><p>Comprobantes de demostración; sin validez tributaria. Se muestran las últimas 100.</p><div className="table-wrap"><table><thead><tr><th>Número</th><th>Cliente</th><th>Total</th><th>Estado</th></tr></thead><tbody>{rows.map(r=><tr key={String(r.id)}><td><Link href={'/admin/facturas/'+r.id}>INT-{String(r.number).padStart(6,'0')}</Link></td><td>{String(r.customer)}</td><td>{money(Number(r.total_cents))}</td><td>{r.status==='void'?'Anulada':'Emitida'}</td></tr>)}</tbody></table></div>{!rows.length&&<p>Aún no hay facturas.</p>}</>;}
