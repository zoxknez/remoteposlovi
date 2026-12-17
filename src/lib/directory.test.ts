import {describe,it,expect} from "vitest";
import {RESOURCES} from "@/data/sources";
import {DEFAULT, readFilters, writeFilters, selectResources} from "./directory";
describe("direktorijum",()=>{
 it("deli zemlju, oblast i upit bez gubitka drugih parametara",()=>{
   const input=new URLSearchParams("q=RemoteTed&zemlja=srbija&oblast=Poslovi&filter=free&utm_source=x");
   const f=readFilters(input);
   expect(f).toEqual({query:"RemoteTed",country:"rs",section:"Poslovi",refine:"free"});
   expect(writeFilters(f,input).get("utm_source")).toBe("x");
   expect(readFilters(writeFilters(f,new URLSearchParams()))).toEqual(f);
 });
 it("prikazuje direktne rezultate i kombinuje upit i zemlju",()=>{
   const f={...DEFAULT,query:"Србија RemoteTed",country:"rs" as const};
   expect(selectResources(RESOURCES,f,[]).map(x=>x.id)).toHaveLength(1);
   expect(selectResources(RESOURCES,{...f,country:"hr"},[])).toHaveLength(0);
 });
 it("odvojeno filtrira sacuvane izvore i zaposljavanje",()=>{
   expect(selectResources(RESOURCES,{...DEFAULT,refine:"saved"},[RESOURCES[0].id]).map(x=>x.id)).toEqual([RESOURCES[0].id]);
   expect(selectResources(RESOURCES,{...DEFAULT,section:"Poslovi"},[]).every(x=>x.section==="Poslovi")).toBe(true);
 });
});
