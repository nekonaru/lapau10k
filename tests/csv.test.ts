import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "@/lib/csv";

describe("csvCell", () => {
  it("quotes commas, quotes and newlines", () => {
    expect(csvCell("Padang, Sumatera Barat")).toBe('"Padang, Sumatera Barat"');
    expect(csvCell('Kata "kutip"')).toBe('"Kata ""kutip"""');
    expect(csvCell("baris 1\nbaris 2")).toBe('"baris 1\nbaris 2"');
  });

  it("neutralizes spreadsheet formulas", () => {
    expect(csvCell("=1+1")).toBe("'=1+1");
    expect(csvCell("+cmd")).toBe("'+cmd");
    expect(csvCell("-2+3")).toBe("'-2+3");
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });

  it("keeps normal text and numbers", () => {
    expect(csvCell("Ayam Pop")).toBe("Ayam Pop");
    expect(csvCell(10000)).toBe("10000");
    expect(csvCell(null)).toBe("");
  });
});

describe("toCsv", () => {
  it("joins rows with CRLF", () => {
    expect(toCsv([["a", "b"], ["c", "d"]])).toBe("a,b\r\nc,d");
  });
});
