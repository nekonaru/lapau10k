import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_DIMENSION = 1600;
const MAX_INPUT_PIXELS = 40_000_000;

export async function processImageUpload(
  file: File,
): Promise<{ buffer: Buffer; contentType: string; extension: string } | { error: string }> {
  if (!ALLOWED.includes(file.type)) {
    return { error: "Foto harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_SIZE) {
    return { error: "Ukuran foto maksimal 5 MB." };
  }
  const input = Buffer.from(await file.arrayBuffer());
  try {
    // rotate() applies EXIF orientation before the metadata is stripped;
    // the output has no EXIF, no GPS and a capped size.
    const output = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();
    return { buffer: output, contentType: "image/webp", extension: "webp" };
  } catch {
    return { error: "File bukan gambar yang valid." };
  }
}

export async function uploadImage(
  supabase: SupabaseClient,
  bucket: string,
  file: File,
  prefix: string,
): Promise<{ path: string } | { error: string }> {
  const processed = await processImageUpload(file);
  if ("error" in processed) return { error: processed.error };

  const path = `${prefix}/${Date.now()}-${crypto.randomUUID()}.${processed.extension}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, processed.buffer, {
      contentType: processed.contentType,
      upsert: false,
    });
  if (error) return { error: error.message };
  return { path };
}
