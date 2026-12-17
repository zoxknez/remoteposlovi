import { ALL_SCOPES, getCountry } from "@/data/countries";
import { matchesSearch } from "@/lib/search";
import type { CountryCode, Resource, ResourceSection } from "@/types";

export const SECTIONS: ResourceSection[] = ["Poslovi","Freelance","Karijera","Učenje","Poslovanje","Sigurnost","Produktivnost","Komunikacija","AI","Zajednice","Remote rad"];
export const REFINE = ["region","free","official","open","beginner","new","saved"] as const;
export const PAGE_SIZE = 18;
export type Filters = { query:string; country:CountryCode | "all"; section:ResourceSection | "Sve"; refine:(typeof REFINE)[number] | "none" };
export const DEFAULT: Filters = {query:"",country:"all",section:"Sve",refine:"none"};

export function readFilters(params: URLSearchParams): Filters {
  const section=SECTIONS.find(value=>value===params.get("oblast"));
  const refine=REFINE.find(value=>value===params.get("filter"));
  return {query:(params.get("q")??"").slice(0,120),country:ALL_SCOPES.find(scope=>scope.slug===params.get("zemlja"))?.code??"all",section:section??"Sve",refine:refine??"none"};
}

export function writeFilters(filters:Filters, current:URLSearchParams) {
  const params=new URLSearchParams(current);
  const values={q:filters.query.trim(),zemlja:filters.country==="all"?"":getCountry(filters.country).slug,oblast:filters.section==="Sve"?"":filters.section,filter:filters.refine==="none"?"":filters.refine};
  for (const [key,value] of Object.entries(values)) if(value) params.set(key,value); else params.delete(key);
  return params;
}
export function selectResources(resources: Resource[],filters:Filters,saved:string[]) {
  return resources.filter(item=>{
    if (filters.country!=="all"&&item.country!==filters.country) return false;
    if (filters.section!=="Sve"&&item.section!==filters.section) return false;
    if (filters.refine==="new"&&item.addedOn!=="2026-12-17") return false;
    if (filters.refine==="saved"&&!saved.includes(item.id)) return false;
    if (filters.refine==="region"&&item.regionSupport!=="confirmed") return false;
    if (filters.refine==="free"&&item.pricing!=="free") return false;
    if (filters.refine==="open"&&!item.openSource) return false;
    if (filters.refine==="official"&&!item.official) return false;
    if (filters.refine==="beginner"&&!item.audience.some(x=>x==="beginner"||x==="junior"||x==="student")) return false;
    return matchesSearch([item.name,item.description,item.label,item.section,getCountry(item.country).name,...item.tags,...item.categories].join(" "),filters.query);
  }).sort((a,b)=> {
    const rank=(r:Resource)=>Number(r.featured)+Number(r.section==="Poslovi"||r.section==="Freelance")*2;
    return rank(b)-rank(a);
  });
}
