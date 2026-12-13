export const metadata={title:'Facturas'};
import {requirePageActor} from '@/lib/auth/session';import {InvoiceBrowser} from '@/components/invoice-browser';
export default async function Invoices(){await requirePageActor();return <InvoiceBrowser/>;}
