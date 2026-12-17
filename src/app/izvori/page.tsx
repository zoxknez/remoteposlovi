import {JsonLd} from "@/components/JsonLd";
import Link from "next/link";
import {DirectoryExplorer} from "@/components/DirectoryExplorer";
import {RESOURCES} from "@/data/sources";
import {pageMeta} from "@/lib/seo";

export const metadata=pageMeta("Pronađite remote izvore","Portali, karijerne stranice i alati za rad na daljinu. Pretražite ih po tržištu i oblasti.","/izvori");

export default function Izvori(){
 return <main>
  <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:"Baza izvora za remote rad",mainEntity:{"@type":"ItemList",numberOfItems:RESOURCES.length,itemListElement:RESOURCES.map((r,index)=>({"@type":"ListItem",position:index+1,name:r.name,url:r.url}))}}}/>
  <div className="remote-bound remote-directory">
    <p className="eyebrow">01 / PRONAĐITE POSAO</p>
    <h1>Pronađite remote izvore</h1>
    <p>U bazi je {RESOURCES.length} portala, karijernih stranica i alata. Oglas i prijavu otvarate kod izvora.</p>
    <Link href="/wizard" className="remote-directory-help">Niste sigurni gde da počnete? →</Link>
    <DirectoryExplorer resources={RESOURCES} />
  </div>
 </main>
}
