import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { processImageUpload } from "@/lib/storage";

async function samplePng(): Promise<Buffer> {
  return sharp({
    create: {
      width: 8,
      height: 8,
      channels: 3,
      background: { r: 200, g: 100, b: 50 },
    },
  })
    .png()
    .toBuffer();
}

describe("processImageUpload", () => {
  it("converts an image to webp and strips metadata", async () => {
    const png = await samplePng();
    const file = new File([new Uint8Array(png)], "foto.png", { type: "image/png" });
    const result = await processImageUpload(file);
    expect("error" in result).toBe(false);
    if ("error" in result) return;
    expect(result.contentType).toBe("image/webp");
    const meta = await sharp(result.buffer).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.exif).toBeUndefined();
  });

  it("rejects a file whose content is not an image", async () => {
    const file = new File(["<html>bukan gambar</html>"], "palsu.png", {
      type: "image/png",
    });
    const result = await processImageUpload(file);
    expect("error" in result).toBe(true);
  });

  it("rejects a disallowed mime type", async () => {
    const file = new File(["<svg/>"], "x.svg", { type: "image/svg+xml" });
    const result = await processImageUpload(file);
    expect("error" in result).toBe(true);
  });
});
