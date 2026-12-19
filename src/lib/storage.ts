const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export async function uploadImage(
  supabase: NonNullable<
    Awaited<ReturnType<typeof import("@/lib/supabase/server").createSupabaseServerClient>>
  >,
  bucket: string,
  file: File,
  prefix: string,
): Promise<{ path: string } | { error: string }> {
  if (!ALLOWED.includes(file.type)) {
    return { error: "Foto harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_SIZE) {
    return { error: "Ukuran foto maksimal 5 MB." };
  }
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${prefix}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { error: error.message };
  return { path };
}
