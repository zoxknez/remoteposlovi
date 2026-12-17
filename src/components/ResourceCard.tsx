"use client";

import {getCountry} from "@/data/countries";
import {Icon} from "@/components/Icon";
import type {Resource,SourceHealth} from "@/types";

const PRICING:Record<Resource["pricing"],string>={free:"Besplatno",freemium:"Besplatno i plaćeno",paid:"Plaćeno",unknown:"Proverite cenu"};
const REGION:Record<Resource["regionSupport"],string>={confirmed:"Potvrđeno za region",partial:"Zavisi od oglasa",unknown:"Dostupnost nije potvrđena","not-supported":"Region nije podržan"};

export function ResourceCard({resource,saved,onToggle,health}:{resource:Resource;saved:boolean;onToggle:(id:string)=>void;health?:SourceHealth}) {
 const country=getCountry(resource.country);
 return <article className="remote-source">
  <div className="remote-source-top">
   <p>{resource.section} · {country.name}</p>
   <button type="button" aria-pressed={saved} aria-label={saved?`Uklonite ${resource.name} iz sačuvanih`:`Sačuvajte ${resource.name}`} onClick={()=>onToggle(resource.id)}><Icon name="heart" className="size-5" /></button>
  </div>
  <h3>{resource.name}</h3>
  <p className="remote-source-description">{resource.description}</p>
  <p className="remote-source-meta">{PRICING[resource.pricing]} · {REGION[resource.regionSupport]}{resource.official?" · Zvanični izvor":""}{resource.openSource?" · Otvoreni kod":""}</p>
  {resource.regionSupportNote&&<details><summary>Uslovi pristupa</summary><p>{resource.regionSupportNote}</p></details>}
  {health&&!health.ok&&<p className="remote-source-meta">Link nije potvrđen pri poslednjoj automatskoj proveri.</p>}
  <a href={resource.url} target="_blank" rel="noreferrer" aria-label={`Otvorite izvor: ${resource.name} (novi tab)`}>Otvorite izvor <span aria-hidden>↗</span></a>
 </article>;
}
