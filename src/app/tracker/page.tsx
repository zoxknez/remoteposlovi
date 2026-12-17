import { FlowHeading } from "@/components/FlowHeading";
import { TrackerBoard } from "@/components/TrackerBoard";
import { pageMeta } from "@/lib/seo";
export const metadata=pageMeta("Tracker prijava","Lokalni premium tracker prijava sa follow-up ICS podsetnicima.","/tracker");
export default function Page(){return <main><FlowHeading label="03 / PRATITE PRIJAVU" title="Moje prijave" description="Pratite statuse, verzije CV-ja i sledeći kontakt. Podaci ostaju u ovom pregledaču." next={{href:"/izvori?filter=saved",label:"Otvorite sačuvane izvore"}} /><div className="mx-auto max-w-6xl px-5 py-12 md:px-12 md:py-16"><TrackerBoard /></div></main>}
