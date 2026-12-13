export const metadata={title:'Zero Waste'};
import {requirePageActor} from '@/lib/auth/session';
import {getDb} from '@/lib/db';
import {wasteOverview} from '@/lib/services/zero-waste';
import {ZeroWasteWorkbench} from '@/components/zero-waste';
export default async function ZeroWaste(){const actor=await requirePageActor(true);return <ZeroWasteWorkbench initial={await wasteOverview(getDb(),actor)}/>;}
