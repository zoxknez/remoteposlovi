import { describe, it, expect } from "vitest";
import { matchesSearch } from "./search";
describe("pretraga resursa", () => {
 it("trazi sve reci nezavisno od redosleda i dijakritike", () => {
  expect(matchesSearch("Učenje, podaci i programiranje", "programiranje ucenje")).toBe(true);
  expect(matchesSearch("Učenje, podaci i programiranje", "programiranje podrska")).toBe(false);
 });
 it("podrzava srpsku cirilicu i razlicite upise slova dj", () => {
  expect(matchesSearch("Početni vodič: međunarodni remote posao", "међународни водич")).toBe(true);
  expect(matchesSearch("Početni vodič: međunarodni remote posao", "medjunarodni")).toBe(true);
 });
 it("prazan upit ne suzava", () => expect(matchesSearch("Remote rad", "  ")).toBe(true));
});
