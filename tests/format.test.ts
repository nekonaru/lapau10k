import { describe, expect, it } from "vitest";
import { formatDate, formatRating, formatRupiah, safeHttpUrl, slugify, truncate } from "@/lib/format";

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

describe("safeHttpUrl", () => {
  it("keeps http and https links", () => {
    expect(safeHttpUrl("https://maps.app.goo.gl/abc")).toContain("https://maps.app.goo.gl/abc");
    expect(safeHttpUrl("http://contoh.com")).toBe("http://contoh.com/");
  });

  it("rejects script and data URLs", () => {
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(safeHttpUrl("")).toBeNull();
    expect(safeHttpUrl(null)).toBeNull();
  });
});

describe("formatRating", () => {
  it("uses an Indonesian decimal comma", () => {
    expect(formatRating(4.75)).toBe("4,8");
    expect(formatRating(5)).toBe("5,0");
  });
});
