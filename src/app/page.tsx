import Link from "next/link";
import {DECEMBER_GUIDES} from "@/data/december-guides";
import {RESOURCES} from "@/data/sources";
import {pageMeta} from "@/lib/seo";

export const metadata=pageMeta("Remote rad sa Balkana","Pronađite izvore za remote posao, proverite uslove i pošaljite prijavu iz zemlje u kojoj živite.","/");

const STEPS=[
 {n:"01",title:"Pronađite posao",text:"Pregledajte portale i direktne izvore za remote uloge i freelance projekte.",primary:["Izvori za posao","/izvori?oblast=Poslovi"],extra:["Freelance izvori","/izvori?oblast=Freelance"]},
 {n:"02",title:"Proverite oglas",text:"Proverite dozvoljene zemlje, oblik saradnje i da li firma zaista stoji iza oglasa.",primary:["Provera lokacije","/vodici/remote-oglas-lokacija"],extra:["Provera prevare","/provera-oglasa"]},
 {n:"03",title:"Pošaljite prijavu",text:"Pripremite CV za oglas i zabeležite rok i sledeći korak na jednom mestu.",primary:["Pripremite CV","/alati"],extra:["Evidencija prijava","/tracker"]},
];

export default function Home(){
 return <main className="remote-home">
  <section className="remote-lead" id="directory">
   <div className="remote-bound">
    <p className="field-kicker"><span aria-hidden /> OD PRVOG OGLASA DO PRIJAVE</p>
    <h1>Remote rad sa Balkana</h1>
    <p>Pronađite gde da tražite posao, proverite da li možete da radite iz svoje zemlje i pripremite prijavu.</p>
    <form action="/izvori" className="field-search" role="search" aria-label="Pretraga izvora">
      <label className="sr-only" htmlFor="field-query">Pretražite izvore</label>
      <input id="field-query" name="q" type="search" maxLength={120} placeholder="Npr. podrška Srbija ili Python" />
      <button type="submit">Pretražite <span aria-hidden>→</span></button>
    </form>
    <div className="remote-lead-meta"><span>{RESOURCES.length} izvora · 8 zemalja regiona</span><Link href="/wizard">Ne znate odakle da krenete?</Link></div>
   </div>
  </section>
  <section className="remote-bound remote-journey" aria-labelledby="journey">
    <p className="eyebrow">TRI KORAKA</p><h2 id="journey">Od pretrage do prijave</h2>
    <ol className="remote-steps">{STEPS.map(s=><li key={s.n}><div className="remote-step-number">{s.n}</div><h3>{s.title}</h3><p>{s.text}</p><Link href={s.primary[1]}>{s.primary[0]} →</Link><Link href={s.extra[1]}>{s.extra[0]} ↗</Link></li>)}</ol>
  </section>
  <section className="remote-bound remote-picks" aria-labelledby="picks">
    <div><p className="eyebrow">PRAKTIČNI VODIČI</p><h2 id="picks">Kad znate šta tražite</h2><p>Primeri i konkretni koraci za situacije u kojima oglas ne daje sve odgovore.</p><Link className="field-action" href="/vodici">Vodiči i alati →</Link></div>
    <ul>{DECEMBER_GUIDES.filter(g=>g.slug!=="remote-oglas-lokacija").map(g=><li key={g.slug}><Link href={`/vodici/${g.slug}`}><span><small>{g.category}</small>{g.title}</span><b aria-hidden>↗</b></Link></li>)}</ul>
  </section>
 </main>
}
