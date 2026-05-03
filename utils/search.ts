import { BENGALI_KEYWORD_MAP, PRODUCTS, type Product } from "@/constants/data";

export function searchProducts(query: string): Product[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  let q = trimmed.toLowerCase();

  // Bengali keyword mapping — translate any matched Bengali tokens to English
  for (const [bn, en] of Object.entries(BENGALI_KEYWORD_MAP)) {
    if (trimmed.includes(bn)) {
      q = (q + " " + en).toLowerCase();
    }
  }

  return PRODUCTS.filter((p) => {
    const haystack = [
      p.name,
      p.brand,
      p.category,
      p.subCategory,
      p.nameBn,
      p.unit,
    ]
      .join(" ")
      .toLowerCase();
    return q
      .split(/\s+/)
      .filter(Boolean)
      .some((token) => haystack.includes(token));
  });
}

export function autocompleteSuggestions(query: string, limit = 6): string[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of PRODUCTS) {
    const candidates = [p.name, p.brand, p.subCategory];
    for (const c of candidates) {
      const key = c.toLowerCase();
      if (key.includes(trimmed) && !seen.has(key)) {
        seen.add(key);
        out.push(c);
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}
