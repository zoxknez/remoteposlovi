const CYRILLIC: Record<string,string> = Object.fromEntries(
  Array.from("абвгдђежзијклљмнњопрстћуфхцчџш").map((letter, index) => [letter, "a b v g d dj e z z i j k l lj m n nj o p r s t c u f h c c dz s".split(" ")[index]])
);

export function normalizeSearch(value: string): string {
  return value.toLowerCase().replace(/[а-яђјљњћџ]/g, letter => CYRILLIC[letter] ?? letter)
    .replace(/đ/g, "dj").normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function matchesSearch(haystack: string, query: string): boolean {
  const terms = normalizeSearch(query).split(" ").filter(Boolean);
  if (!terms.length) return true;
  const text = normalizeSearch(haystack);
  return terms.every(term => text.includes(term));
}
