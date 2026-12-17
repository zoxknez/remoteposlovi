import {describe,it,expect} from "vitest";
import {JOB_SOURCE_UPDATE} from "./job-sources";
import {RESOURCES} from "./sources";
describe("novi izvori za posao",()=>{
 it("uključuje sve nove izvore bez duplikata i bez obećanja o lokaciji",()=>{
  expect(JOB_SOURCE_UPDATE).toHaveLength(34);
  const sources=RESOURCES.filter(x=>x.addedOn==="2026-12-17");
  expect(sources).toHaveLength(JOB_SOURCE_UPDATE.length);
  expect(new Set(sources.map(x=>x.url)).size).toBe(sources.length);
  expect(sources.every(x=>x.regionSupport==="partial"&&["Poslovi","Freelance"].includes(x.section))).toBe(true);
 });
});
