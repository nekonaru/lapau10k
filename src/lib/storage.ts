import type { SupabaseClient } from "@supabase/supabase-js";

const MAX_SIZE = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function hasValidSignature(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (file.type === "image/png") {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (file.type === "image/webp") {
    const riff = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF";
    const webp = String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    return riff && webp;
  }
  return false;
}

export async function uploadImage(
  supabase: SupabaseClient,
  bucket: string,
  file: File,
  prefix: string,
): Promise<{ path: string } | { error: string }> {
  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return { error: "Foto harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_SIZE) {
    return { error: "Ukuran foto maksimal 5 MB." };
  }
  if (!(await hasValidSignature(file))) {
    return { error: "Isi file bukan gambar yang valid." };
  }
  const path = `${prefix}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { error: error.message };
  return { path };
}
