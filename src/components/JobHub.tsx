import {DirectoryExplorer} from "@/components/DirectoryExplorer";
import {JsonLd} from "@/components/JsonLd";
import {RESOURCES} from "@/data/sources";

const JOBS=RESOURCES.filter(item=>item.section==="Poslovi"||item.section==="Freelance");
const NEW=JOBS.filter(item=>item.addedOn==="2026-12-17");

export function JobHub(){
 return <main>
  <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:"Remote poslovi sa Balkana",mainEntity:{"@type":"ItemList",numberOfItems:JOBS.length,itemListElement:JOBS.map((r,index)=>({"@type":"ListItem",position:index+1,name:r.name,url:r.url}))}}} />
  <div className="remote-bound remote-directory job-hub">
    <p className="eyebrow">REMOTE POSLOVI · BALKAN I SVET</p>
    <h1>Pronađite remote posao.</h1>
    <p>{JOBS.length} izvora za posao i freelance. Oglase proveravate i prijavljujete se direktno kod izvora.</p>
    <DirectoryExplorer resources={JOBS} newCount={NEW.length} />
  </div>
 </main>
}
