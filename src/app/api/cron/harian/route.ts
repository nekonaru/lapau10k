import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { logSecurityEvent } from "@/lib/security-log";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!cronAuthorized(request)) {
    logSecurityEvent("cron_unauthorized", { job: "harian" });
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ skipped: "Supabase belum dikonfigurasi" });
  }
  const { data, error } = await supabase.rpc("reset_daily_stock");
  if (error) {
    logSecurityEvent("cron_failed", { job: "harian", code: error.code ?? null });
    return NextResponse.json({ error: "Cron gagal dijalankan." }, { status: 500 });
  }
  logSecurityEvent("cron_reset_daily_stock", { reset: Number(data ?? 0) });
  return NextResponse.json({ reset: data ?? 0 });
}
