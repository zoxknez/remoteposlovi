"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {ResourceCard} from "@/components/ResourceCard";
import {ALL_SCOPES} from "@/data/countries";
import {DEFAULT, PAGE_SIZE, REFINE, SECTIONS, readFilters, selectResources, writeFilters, type Filters} from "@/lib/directory";
import {getSavedResources,toggleSavedResource} from "@/lib/storage";
import type {Resource,SourceHealth} from "@/types";

const LABELS:Record<(typeof REFINE)[number],string>={region:"Potvrđeno za region",free:"Besplatno",official:"Zvanični izvori",open:"Otvoreni kod",beginner:"Za početnike",saved:"Sačuvani izvori"};

export function DirectoryExplorer({resources}:{resources:Resource[]}) {
  const [filters,setFilters]=useState<Filters>(DEFAULT);
  const [page,setPage]=useState(1);
  const [ready,setReady]=useState(false);
  const [saved,setSaved]=useState<string[]>([]);
  const [health,setHealth]=useState<Record<string,SourceHealth>>({});
  const results=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    let active=true;
    const hydrate=()=>{if(!active)return;setFilters(readFilters(new URLSearchParams(location.search)));setPage(1);setSaved(getSavedResources());setReady(true)};
    queueMicrotask(hydrate);
    window.addEventListener("popstate",hydrate);
    fetch("/api/health").then(r=>r.ok?r.json():null).then((payload:{items?:SourceHealth[]}|null)=>{if(active&&payload?.items)setHealth(Object.fromEntries(payload.items.map(i=>[i.id,i])))}).catch(()=>{});
    return ()=>{active=false;window.removeEventListener("popstate",hydrate)};
  },[]);
  const matches=useMemo(()=>selectResources(resources,filters,saved),[resources,filters,saved]);
  const pages=Math.max(1,Math.ceil(matches.length/PAGE_SIZE));
  const current=Math.min(page,pages);
  const start=(current-1)*PAGE_SIZE;
  const filtered=filters.query.trim()||filters.country!=="all"||filters.section!=="Sve"||filters.refine!=="none";
  function apply(next:Filters) {
    setFilters(next); setPage(1);
    const query=writeFilters(next,new URLSearchParams(location.search)).toString();
    window.history.replaceState(null,"",location.pathname+(query?"?"+query:"")+location.hash);
  }
  function turn(next:number){setPage(next);results.current?.focus({preventScroll:true});results.current?.scrollIntoView({block:"start",behavior:"instant"})}
  return <section id="directory" aria-labelledby="dir-results">
    <div className="remote-filters">
      <div className="remote-filter-row">
        <label>Pretražite izvore<input type="search" value={filters.query} maxLength={120} onChange={e=>apply({...filters,query:e.target.value})} placeholder="Npr. podrška Srbija, SQL, CV" /></label>
        <label>Tržište izvora<select value={filters.country} onChange={e=>apply({...filters,country:e.target.value as Filters["country"]})}><option value="all">Sva tržišta</option>{ALL_SCOPES.map(s=><option key={s.code} value={s.code}>{s.name}</option>)}</select></label>
        <label>Oblast<select value={filters.section} onChange={e=>apply({...filters,section:e.target.value as Filters["section"]})}><option value="Sve">Sve oblasti</option>{SECTIONS.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
      </div>
      <div className="remote-filter-secondary">
        <label>Dodatni filter<select value={filters.refine} onChange={e=>apply({...filters,refine:e.target.value as Filters["refine"]})}><option value="none">Bez dodatnog filtera</option>{REFINE.filter(x=>x!=="saved").map(x=><option value={x} key={x}>{LABELS[x]}</option>)}</select></label>
        <button className="field-action" type="button" aria-pressed={filters.refine==="saved"} onClick={()=>apply({...DEFAULT,refine:filters.refine==="saved"?"none":"saved"})}>Sačuvani izvori{saved.length?" ("+saved.length+")":""}</button>
        {filtered&&<button className="remote-text-button" type="button" onClick={()=>apply(DEFAULT)}>Poništite filtere</button>}
      </div>
      <p>Tržište označava fokus izvora. Zemlju iz koje možete da radite proverite u oglasu poslodavca.</p>
    </div>
    <div className="remote-result-head">
      <h2 ref={results} id="dir-results" tabIndex={-1}>Izvori</h2>
      <p aria-live="polite">{ready?(matches.length? `${start+1}–${Math.min(start+PAGE_SIZE,matches.length)} od ${matches.length} izvora`:"0 izvora"):"Učitavanje izvora…"}</p>
    </div>
    {ready&&matches.length===0 ? <div className="remote-empty"><h3>{filters.refine==="saved"?"Još niste sačuvali nijedan izvor.":"Nema izvora za ove filtere."}</h3><p>{filters.refine==="saved"?"Sačuvajte izvor klikom na srce kod rezultata.":"Probajte kraći upit ili promenite tržište."}</p><button type="button" className="field-action" onClick={()=>apply(DEFAULT)}>Pogledajte sve izvore</button></div> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{(ready?matches.slice(start,start+PAGE_SIZE):[]).map(r=><ResourceCard key={r.id} resource={r} health={health[r.id]} saved={saved.includes(r.id)} onToggle={id=>setSaved(toggleSavedResource(id))} />)}</div>}
    {ready&&pages>1&&<nav className="remote-pagination" aria-label="Strane rezultata"><button type="button" className="field-action" disabled={current<=1} onClick={()=>turn(current-1)}>← Prethodna</button><span>{current} / {pages}</span><button type="button" className="field-action" disabled={current>=pages} onClick={()=>turn(current+1)}>Sledeća →</button></nav>}
  </section>;
}
