import type { ValidationResult } from "@/lib/types";

const FILLER_WORDS = new Set([
  "enak",
  "premium",
  "homemade",
  "home",
  "made",
  "asli",
  "nikmat",
  "spesial",
  "special",
  "khas",
  "lazat",
  "lezat",
  "gurih",
  "fresh",
  "segar",
  "original",
  "ori",
]);

export function normalizeName(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0 && !FILLER_WORDS.has(word))
    .join(" ")
    .trim();
}

export function trigrams(input: string): Set<string> {
  const padded = `  ${input} `;
  const result = new Set<string>();
  for (let i = 0; i < padded.length - 2; i += 1) {
    result.add(padded.slice(i, i + 3));
  }
  return result;
}

export function trigramSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const ta = trigrams(a);
  const tb = trigrams(b);
  let intersection = 0;
  for (const item of ta) {
    if (tb.has(item)) intersection += 1;
  }
  const union = ta.size + tb.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export const SIMILARITY_REJECT = 0.7;
export const SIMILARITY_REVIEW = 0.4;

export function classifySimilarity(
  score: number,
  sameJenis: boolean,
): ValidationResult {
  if (sameJenis || score >= SIMILARITY_REJECT) return "ditolak";
  if (score >= SIMILARITY_REVIEW) return "abu-abu";
  return "lolos";
}

export interface CatalogEntry {
  id: string;
  nama: string;
  jenis_produk: string;
  category_id: string | null;
}

export interface SimilarityOutcome {
  hasil: ValidationResult;
  skor: number;
  produk_mirip_id: string | null;
  produk_mirip_nama: string | null;
}

export function validateAgainstCatalog(
  input: { nama: string; jenis: string; categoryId: string | null },
  catalog: CatalogEntry[],
): SimilarityOutcome {
  const namaA = normalizeName(input.nama);
  const jenisA = normalizeName(input.jenis);

  let best: SimilarityOutcome = {
    hasil: "lolos",
    skor: 0,
    produk_mirip_id: null,
    produk_mirip_nama: null,
  };

  for (const product of catalog) {
    const namaScore = trigramSimilarity(namaA, normalizeName(product.nama));
    const jenisScore = trigramSimilarity(
      jenisA,
      normalizeName(product.jenis_produk),
    );
    const sameJenis =
      jenisA.length > 0 &&
      jenisA === normalizeName(product.jenis_produk);
    let score = Math.max(namaScore, jenisScore);
    if (input.categoryId && product.category_id !== input.categoryId) {
      score *= 0.8;
    }
    if (sameJenis) score = Math.max(score, SIMILARITY_REJECT);
    score = Math.round(score * 100) / 100;

    if (score > best.skor) {
      best = {
        hasil: classifySimilarity(score, sameJenis),
        skor: score,
        produk_mirip_id: product.id,
        produk_mirip_nama: product.nama,
      };
    }
  }

  return best;
}
