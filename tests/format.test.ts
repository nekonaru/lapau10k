import { describe, expect, it } from "vitest";
import { formatDate, formatRupiah, slugify, truncate } from "@/lib/format";

describe("formatRupiah", () => {
  it("formats whole rupiah without decimals", () => {
    expect(formatRupiah(10000)).toContain("10.000");
    expect(formatRupiah(38137)).toContain("38.137");
  });
});

describe("slugify", () => {
  it("creates url safe slugs", () => {
    expect(slugify("Ayam Pop + Nasi")).toBe("ayam-pop-nasi");
    expect(slugify("  Es Teh Manis  ")).toBe("es-teh-manis");
  });
});

describe("truncate", () => {
  it("keeps short text and cuts long text", () => {
    expect(truncate("pendek", 10)).toBe("pendek");
    expect(truncate("abcdefghij", 5)).toBe("abcd...");
  });
});

describe("formatDate", () => {
  it("formats an ISO date in Indonesian", () => {
    expect(formatDate("2026-12-20T10:00:00+07:00")).toMatch(/2026/);
  });
});
