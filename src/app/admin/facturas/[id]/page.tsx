import { notFound } from 'next/navigation';
import { requirePageActor } from '@/lib/auth/session';
import { getDb,query } from '@/lib/db';
import { money } from '@/lib/money';
import { InvoiceActions } from '@/components/invoice-actions';
export default async function Invoice({params}:{params:Promise<{id:string}>
}){const actor=await requirePageActor();const {id}=await params,db=getDb();const r=(await query(db.client,`SELECT i.*,s.customer,s.subtotal_cents,s.discount_cents,s.tax_bps,s.tax_cents,s.total_cents,p.method,p.tendered_cents,p.change_cents,p.reference FROM invoices i JOIN sales s ON s.id=i.sale_id JOIN payment_attempts p ON p.id=i.payment_id WHERE i.id=?`,[id])).rows[0];if(!r)notFound();const items=(await query(db.client,'SELECT * FROM sale_items WHERE sale_id=?',[r.sale_id])).rows;return <article className="invoice">
<h1>
Factura INT-{String(r.number).padStart(6,'0')}</h1>
<p>
Rosinelda · Comprobante interno de demostración, sin validez tributaria</p>
<p>
Cliente: {String(r.customer)}<br/>
Emisión: {new Intl.DateTimeFormat('es-EC',{timeZone:'America/Guayaquil',dateStyle:'medium',timeStyle:'short'}).format(new Date(String(r.issued_at)))}</p>
{r.status==='void'&&<p className="feedback error">
Anulada: {String(r.void_reason)}</p>
}<div className="table-wrap">
<table>
<thead>
<tr>
<th>
Producto</th>
<th>
Cantidad</th>
<th>
Precio unitario</th>
<th>
Importe</th>
</tr>
</thead>
<tbody>
{items.map(i=>
<tr key={String(i.id)}>
<td>
{String(i.product_name)} · {String(i.variant_name)}</td>
<td>
{Number(i.quantity)}</td>
<td>
{money(Number(i.unit_price_cents))}</td>
<td>
{money(Number(i.unit_price_cents)*Number(i.quantity))}</td>
</tr>
)}</tbody>
</table>
</div>
<dl>
<dt>
Subtotal</dt>
<dd>
{money(Number(r.subtotal_cents))}</dd>
<dt>
Descuento</dt>
<dd>
{money(Number(r.discount_cents))}</dd>
<dt>
IVA {Number(r.tax_bps)/100}%</dt>
<dd>
{money(Number(r.tax_cents))}</dd>
<dt>
Total</dt>
<dd>
{money(Number(r.total_cents))}</dd>
<dt>
Pago simulado</dt>
<dd>
{r.method==='cash'?'Efectivo':r.method==='card'?'Tarjeta':'Transferencia'}</dd>
{r.method==='cash'&&<>
<dt>
Recibido</dt>
<dd>
{money(Number(r.tendered_cents))}</dd>
<dt>
Vuelto</dt>
<dd>
{money(Number(r.change_cents))}</dd>
</>
}{r.reference&&<>
<dt>
Referencia</dt>
<dd>
{String(r.reference)}</dd>
</>}
</dl>
<InvoiceActions id={id} canVoid={actor.role==='admin'&&r.status==='issued'}/>
</article>
;}
