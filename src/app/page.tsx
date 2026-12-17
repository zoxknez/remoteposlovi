import Link from "next/link";
import { DECEMBER_GUIDES } from "@/data/december-guides";
import { DirectoryExplorer } from "@/components/DirectoryExplorer";
import { JsonLd } from "@/components/JsonLd";
import { BALKAN_COUNTRIES } from "@/data/countries";
import { RESOURCES } from "@/data/sources";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "Remote rad sa Balkana",
  "Provereni servisi za remote posao iz Srbije, Hrvatske, BiH, Crne Gore, Severne Makedonije, Slovenije, Kosova i Albanije: oglasnici, freelance platforme, zavodi, porezi, plate i alati.",
  "/",
);

const TOOL_SUITE = [
  { href: "/alati", title: "CV i prijava", text: "Prompt studio + provereni CV/ATS resursi." },
  { href: "/porez", title: "Porezi", text: "Kalkulator za Srbiju i zvanični poreski portali regiona." },
  { href: "/plate", title: "Plate", text: "Preračun satnice u mesečno i godišnje i izvori plata po zemljama." },
  { href: "/provera-oglasa", title: "Provera oglasa", text: "Lokalna provera rizičnih signala, bez lažnog scam score-a." },
  { href: "/tracker", title: "Tracker", text: "Sačuvano, prijavljeno, intervju, ponuda i follow-up." },
  { href: "/wizard", title: "Gde da krenete?", text: "Kratak vodič do najrelevantnijih izvora za vaš profil." },
];

export default function Home() {
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Remote Poslovi",
          description: "Kurirana baza servisa za remote rad i freelance za ljude sa Balkana.",
        }}
      />

      <section className="field-hero">
        <div className="field-wrap field-hero__grid">
          <div className="field-hero__intro">
            <p className="field-kicker"><span aria-hidden /> TERENSKI VODIČ ZA REMOTE RAD</p>
            <h1>Tražite posao,<br />ne gubite vreme.</h1>
            <p className="field-hero__lead">Remote rad sa Balkana: pronađite izvore za svoju zemlju, proverite uslove iz oglasa i pripremite prijavu. Bez obaveznog naloga.</p>
            <form action="/izvori" className="field-search" role="search" aria-label="Brza pretraga servisa">
              <label className="sr-only" htmlFor="field-query">Šta tražite?</label>
              <input id="field-query" name="q" type="search" maxLength={120} placeholder="Npr. podrška Srbija, Python, CV…" />
              <button type="submit">Pretražite <span aria-hidden>↗</span></button>
            </form>
            <div className="field-hero__stats"><span><b>{RESOURCES.length}</b> servisa</span><span><b>{BALKAN_COUNTRIES.length}</b> zemalja regiona</span><Link href="/zemlje">Izaberite zemlju →</Link></div>
          </div>
          <aside className="field-dispatch" aria-label="Šta je novo">
            <div className="field-dispatch__header"><span>IZBOR UREDNIKA</span><span>DEC 2026</span></div>
            <h2>Pre sledeće prijave</h2>
            {DECEMBER_GUIDES.slice(0, 3).map((guide, i) => (
              <Link key={guide.slug} href={`/vodici/${guide.slug}`}><span className="field-number">0{i+1}</span><span>{guide.title}</span><span aria-hidden>↗</span></Link>
            ))}
            <Link className="field-all-guides" href="/vodici">Pogledajte sve vodiče <span aria-hidden>→</span></Link>
          </aside>
        </div>
      </section>

      <div className="mx-auto max-w-[1540px] px-5 py-14 md:px-12 md:py-20">
        <section className="field-shelf mb-12" aria-labelledby="novi-resursi">
          <div className="field-shelf__heading">
            <p className="eyebrow">NOVO U BAZI · DECEMBAR 2026.</p>
            <h2 id="novi-resursi">Od pretrage do prve ponude</h2>
            <p>Tri polazišta za različite situacije. Svaki izvor otvara se direktno kod izdavača.</p>
          </div>
          <div className="field-shelf__grid">
            {[
              { index: "01", title: "Oglasi dostupni iz Srbije", text: "Krenite od filtera po zemlji, pa proverite konkretan oglas kod poslodavca.", href: "/izvori?zemlja=srbija&q=RemoteTed", cta: "Pronađite izvor" },
              { index: "02", title: "Direktno kod poslodavca", text: "Karijerne stranice kompanija, uz napomene o lokaciji i obliku prijave.", href: "/izvori?q=direktno+kod+firme", cta: "Otvorite karijerne stranice" },
              { index: "03", title: "Veštine koje možete pokazati", text: "Od SQL vežbi do praktičnog primera za podršku ili administraciju.", href: "/vodici/remote-bez-programiranja", cta: "Pročitajte vodič" },
            ].map((item) => <Link key={item.index} href={item.href} className="field-shelf__card"><span className="field-number">{item.index}</span><h3>{item.title}</h3><p>{item.text}</p><b>{item.cta} <span aria-hidden>↗</span></b></Link>)}
          </div>
        </section>

        <section className="mt-4">

          <DirectoryExplorer resources={RESOURCES} />
        </section>

        <section className="mt-24">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">UGRAĐENI ALATI</p>
              <h2 className="mt-3 font-serif text-4xl tracking-[-0.03em] md:text-5xl">Mali alati koji rešavaju konkretan problem.</h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-[#60736b]">
              Sve je napravljeno da radi bez naloga kad god je moguće. Osetljivi tekstovi i tracker ostaju u pregledaču.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_SUITE.map((item, index) => (
              <Link key={item.href} href={item.href} className="group relative overflow-hidden rounded-[1.6rem] border border-[#17312a]/8 bg-white/94 p-6 shadow-[0_16px_38px_rgba(23,49,42,0.05)] transition duration-300 hover:-translate-y-1 hover:border-[#17312a]/14 hover:shadow-[0_24px_54px_rgba(23,49,42,0.09)]">
                <div className="absolute -right-12 -top-12 size-32 rounded-full border-[20px] border-[#f2f5f1]" aria-hidden />
                <div className="relative flex items-center justify-between gap-4">
                  <span className="grid size-11 place-items-center rounded-2xl bg-[#17312a] text-xs font-bold text-white">{String(index + 1).padStart(2, "0")}</span>
                  <span className="grid size-10 place-items-center rounded-full border border-[#17312a]/8 bg-white text-[#7f8d86] transition group-hover:text-[#dc5b38]">↗</span>
                </div>
                <div className="relative mt-7">
                  <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#dc5b38]">Ugrađeni alat</p>
                  <h3 className="mt-2 font-serif text-[2rem] leading-[1.05] tracking-[-0.03em]">{item.title}</h3>
                  <p className="mt-3 min-h-[52px] text-[15px] leading-7 text-[#60736b]">{item.text}</p>
                </div>
                <div className="relative mt-6 flex items-center justify-between border-t border-[#17312a]/8 pt-4">
                  <span className="text-xs font-semibold text-[#6a7a73]">Bez naloga kad je moguće</span>
                  <span className="text-xs font-bold text-[#17312a] transition group-hover:translate-x-1 group-hover:text-[#dc5b38]">Otvorite →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-24 overflow-hidden rounded-[1.5rem] border border-[#dc5b38]/16 bg-[#fff5f0]">
          <div className="grid gap-6 p-6 md:p-9 lg:grid-cols-[1.3fr_.7fr] lg:items-center">
            <div>
              <span className="inline-flex rounded-full bg-[#dc5b38] px-3 py-1 text-[10px] font-bold tracking-[.12em] text-white">KONTAKT</span>
              <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] md:text-4xl">Pitanje, ispravka ili novi servis?</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#765f57]">
                Ako imate pitanje, primetili ste netačan podatak ili znate koristan servis iz vaše zemlje, pišite na X.
                Za predlog pošaljite link i kratak opis.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <a
                href="https://x.com/KoronVirus"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center rounded-full bg-[#17312a] px-6 text-sm font-bold text-white transition hover:bg-[#244239]"
              >
                Pišite na X · @KoronVirus
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
