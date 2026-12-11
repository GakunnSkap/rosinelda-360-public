'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
export function Navigation({role}:{role?:string}) {const router=useRouter();return <nav aria-label="Navegación principal"><Link href="/">Inicio</Link><Link href="/menu">Menú</Link>{role?<><Link href="/pos">Punto de venta</Link>{role==='admin'&&<Link href="/admin">Administración</Link>}<button className="secondary" onClick={async()=>{const r=await fetch('/api/auth/logout',{method:'POST'});if(r.ok){router.push('/login');router.refresh();}}}><LogOut size={16} aria-hidden="true"/>Salir</button></>:<Link href="/login">Acceso al equipo</Link>}</nav>;}
