import { describe, expect, it } from "vitest";
import {
  classifySimilarity,
  normalizeName,
  trigramSimilarity,
  validateAgainstCatalog,
} from "@/lib/similarity";

describe("normalizeName", () => {
  it("lowercases and strips punctuation", () => {
    expect(normalizeName("Keripik Pisang!!")).toBe("keripik pisang");
  });

  it("removes filler words", () => {
    expect(normalizeName("Keripik Pisang Premium Homemade")).toBe("keripik pisang");
    expect(normalizeName("Es Teh Enak Asli")).toBe("es teh");
  });
});

describe("trigramSimilarity", () => {
  it("scores identical text as 1", () => {
    expect(trigramSimilarity("mie ayam", "mie ayam")).toBe(1);
  });

  it("scores different text low", () => {
    expect(trigramSimilarity("mie ayam", "es jeruk")).toBeLessThan(0.2);
  });

  it("handles empty input", () => {
    expect(trigramSimilarity("", "mie ayam")).toBe(0);
  });
});

describe("classifySimilarity", () => {
  it("rejects same jenis regardless of score", () => {
    expect(classifySimilarity(0.1, true)).toBe("ditolak");
  });

  it("uses score thresholds", () => {
    expect(classifySimilarity(0.2, false)).toBe("lolos");
    expect(classifySimilarity(0.5, false)).toBe("abu-abu");
    expect(classifySimilarity(0.9, false)).toBe("ditolak");
  });
});

describe("validateAgainstCatalog", () => {
  const catalog = [
    { id: "p1", nama: "Keripik Pisang", jenis_produk: "keripik pisang", category_id: "c1" },
    { id: "p2", nama: "Mie Ayam", jenis_produk: "mie ayam", category_id: "c2" },
  ];

  it("rejects a same jenis product", () => {
    const result = validateAgainstCatalog(
      { nama: "Kripik Pisang Spesial", jenis: "keripik pisang", categoryId: "c1" },
      catalog,
    );
    expect(result.hasil).toBe("ditolak");
    expect(result.produk_mirip_id).toBe("p1");
  });

  it("lets a clearly different product pass", () => {
    const result = validateAgainstCatalog(
      { nama: "Es Jeruk Peras", jenis: "es jeruk", categoryId: "c3" },
      catalog,
    );
    expect(result.hasil).toBe("lolos");
  });

  it("handles an empty catalog", () => {
    const result = validateAgainstCatalog(
      { nama: "Apa Saja", jenis: "apa saja", categoryId: null },
      [],
    );
    expect(result.hasil).toBe("lolos");
    expect(result.produk_mirip_id).toBeNull();
  });
});
