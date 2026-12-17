import { FlowHeading } from "@/components/FlowHeading";
import { ScamChecker } from "@/components/ScamChecker";
import { pageMeta } from "@/lib/seo";

export const metadata=pageMeta("Provera oglasa","Lokalna provera rizičnih signala u oglasu ili poruci, bez lažnog scam procenta.","/provera-oglasa");
export default function Page(){return <main><FlowHeading label="02 / PROVERITE OGLAS" title="Proverite oglas" description="Proverite sumnjive obrasce u poruci ili oglasu pre nego što ostavite podatke. Rezultat nije dokaz da je oglas legitiman." next={{href:"/vodici/remote-oglas-lokacija",label:"Proverite iz koje zemlje možete da radite"}} /><div className="mx-auto max-w-6xl px-5 py-12 md:px-12 md:py-16"><ScamChecker /></div></main>}
