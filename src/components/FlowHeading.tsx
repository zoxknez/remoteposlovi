import Link from "next/link";

export function FlowHeading({label,title,description,next}:{label:string;title:string;description:string;next?:{href:string;label:string}}) {
 return <section className="remote-flow-heading"><div className="remote-bound">
   <p className="eyebrow">{label}</p><h1>{title}</h1><p>{description}</p>
   {next&&<Link href={next.href} className="remote-directory-help">{next.label} →</Link>}
 </div></section>;
}
