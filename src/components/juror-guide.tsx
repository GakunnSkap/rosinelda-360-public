
'use client';
import {useState} from 'react';
import Link from 'next/link';
export function JurorGuide({role}:{role:string}){
 const[open,setOpen]=useState(false),[dismissed,setDismissed]=useState(false);
 if(dismissed)return null;
 const steps=role==='admin'?[
 ['/admin','1. Comprende el negocio','Ventas y existencias de la BD demo.'],
 ['/admin/zero-waste','2. Detecta una oportunidad','Ingrediente en riesgo, receta, simulador y aprobación explícita.'],
 ['/menu','3. Consulta el menú','Las promociones válidas llegan al catálogo público.'],
 ['/pos','4. Cotiza una venta','Pago simulado; solo al confirmar se registra y consume stock.'],
 ['/admin/facturas','5. Sigue el resultado','Factura e inventario; Zero Waste muestra consumo real.']
 ]:[['/pos','1. Atiende una venta','Cotización y pago simulado, sin modificar recetas.'],['/admin/facturas','2. Consulta el comprobante','Historial persistido; la anulación corresponde al administrador.']];
 return <section className="juror-guide no-print" aria-label="Guía de evaluación"><div><span className="role-pill">{role==='admin'?'Administrador':'Cajero'} · Demo</span><button className="text-button" aria-expanded={open} aria-controls={open?'juror-steps':undefined} onClick={()=>setOpen(!open)}>{open?'Cerrar recorrido':'Recorrido de 2 minutos'}</button><button className="text-button" onClick={()=>setDismissed(true)} aria-label="Descartar guía de evaluación">Descartar</button></div>{open&&<div id="juror-steps" className="juror-steps">{steps.map(([href,title,detail])=><Link href={href} key={title}><strong>{title}</strong><span>{detail}</span></Link>)}<p>Solo enlaces reales. No aprueba promociones, cobra ni modifica la base automáticamente. Puedes cerrar esta guía.</p></div>}</section>;
}
