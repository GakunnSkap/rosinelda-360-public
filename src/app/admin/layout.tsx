import {JurorGuide} from '@/components/juror-guide';
export const metadata={title:'Administración',robots:{index:false,follow:false}};
import {requirePageActor}from'@/lib/auth/session';import{AdminNavigation}from'@/components/navigation';
export default async function AdminLayout({children}:{children:React.ReactNode}){const actor=await requirePageActor();return <div className="admin-shell"><div className="no-print"><AdminNavigation role={actor.role}/></div><div className="admin-content"><JurorGuide role={actor.role}/>{children}</div></div>;}
