import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { currentActor } from '@/lib/auth/session';
import { Navigation } from '@/components/navigation';
export const metadata:Metadata={title:'Rosinelda 360',description:'Heladería, frutería y cafetería de Ibarra. Entorno demostrativo Rosinelda 360.'};
export const dynamic='force-dynamic';
export default async function Layout({children}:{children:React.ReactNode}) {const actor=await currentActor();return <html lang="es"><body><a className="skip" href="#contenido">Saltar al contenido</a><header><div className="header-inner"><Link className="brand" href="/">Rosinelda <small>360</small></Link><Navigation role={actor?.role}/></div></header><div className="demo">Entorno demostrativo · Precios, recetas, existencias y pagos de prueba</div><main id="contenido">{children}</main><footer>Rosinelda · Heladería, frutería y cafetería · Ibarra, desde 1988</footer></body></html>;}
