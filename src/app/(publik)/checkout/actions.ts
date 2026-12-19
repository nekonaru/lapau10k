"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createOrder } from "@/lib/data/orders";
import { verifyTurnstile } from "@/lib/turnstile";
import { normalizePhone } from "@/lib/whatsapp";

export interface CheckoutState {
  error?: string;
}

const itemSchema = z.object({
  product_id: z.string().min(1),
  qty: z.coerce.number().int().min(1).max(20),
});

const checkoutSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 huruf.").max(100, "Nama maksimal 100 huruf."),
  no_hp: z.string().trim().min(9, "Nomor HP tidak valid.").max(20, "Nomor HP terlalu panjang."),
  alamat: z.string().trim().max(500, "Alamat maksimal 500 huruf."),
  patokan: z.string().trim().max(200).optional(),
  link_peta: z
    .union([
      z.literal(""),
      z
        .string()
        .trim()
        .max(500)
        .refine(
          (value) => /^https?:\/\//i.test(value),
          "Link lokasi harus diawali http atau https.",
        ),
    ])
    .optional(),
  catatan: z.string().trim().max(500).optional(),
  metode_antar: z.enum(["antar", "ambil"]),
  zona_id: z.string().trim().max(64).optional(),
  jam_antar: z.string().trim().max(10).optional(),
});

export async function buatPesanan(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const parsed = checkoutSchema.safeParse({
    nama: formData.get("nama"),
    no_hp: formData.get("no_hp"),
    alamat: formData.get("alamat") ?? "",
    patokan: formData.get("patokan") ?? "",
    link_peta: formData.get("link_peta") ?? "",
    catatan: formData.get("catatan") ?? "",
    metode_antar: formData.get("metode_antar"),
    zona_id: formData.get("zona_id") ?? "",
    jam_antar: formData.get("jam_antar") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Periksa kembali isian." };
  }
  const data = parsed.data;

  if (data.metode_antar === "antar") {
    if (!data.alamat || data.alamat.length < 8) {
      return { error: "Alamat lengkap wajib diisi untuk pengiriman." };
    }
    if (!data.zona_id) return { error: "Pilih zona pengiriman." };
  }

  let items: Array<{ product_id: string; qty: number }>;
  try {
    items = z
      .array(itemSchema)
      .min(1)
      .parse(JSON.parse(String(formData.get("items") ?? "[]")));
  } catch {
    return { error: "Keranjang tidak valid, muat ulang halaman." };
  }

  const turnstile = await verifyTurnstile(
    formData.get("cf-turnstile-response")?.toString() ?? null,
  );
  if (!turnstile.ok) return { error: turnstile.error };

  const result = await createOrder({
    nama: data.nama,
    no_hp: normalizePhone(data.no_hp),
    alamat: data.metode_antar === "ambil" ? "Ambil di tempat" : data.alamat,
    patokan: data.patokan || null,
    link_peta: data.link_peta || null,
    catatan: data.catatan || null,
    zona_id: data.metode_antar === "antar" ? (data.zona_id ?? null) : null,
    metode_antar: data.metode_antar,
    jam_antar: data.metode_antar === "antar" ? data.jam_antar || null : null,
    items,
  });

  if (!result.ok) return { error: result.error };

  redirect(`/checkout/sukses/${result.kode}?token=${result.token}`);
}
