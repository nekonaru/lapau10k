"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth";
import { uploadImage } from "@/lib/storage";

export async function tandaiPayout(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const partnerId = String(formData.get("partner_id") ?? "");
  const periode = String(formData.get("periode") ?? "");
  if (!partnerId || !periode) return;

  let bukti: string | null = null;
  const file = formData.get("bukti");
  if (file instanceof File && file.size > 0) {
    const uploaded = await uploadImage(supabase, "bukti", file, "payout");
    if ("error" in uploaded) {
      redirect(`/admin/rekap?periode=${periode}&error=${encodeURIComponent(uploaded.error)}`);
    }
    bukti = uploaded.path;
  }

  await supabase.from("partner_payouts").upsert(
    {
      partner_id: partnerId,
      periode,
      total_penjualan: Number(formData.get("total_penjualan") ?? 0),
      komisi: Number(formData.get("komisi") ?? 0),
      jumlah_dibayar: Number(formData.get("jumlah_dibayar") ?? 0),
      status: "ditransfer",
      ...(bukti ? { bukti_transfer: bukti } : {}),
    },
    { onConflict: "partner_id,periode" },
  );
  revalidatePath("/admin/rekap");
  redirect(`/admin/rekap?periode=${periode}`);
}
