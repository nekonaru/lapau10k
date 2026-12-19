import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { logSecurityEvent } from "@/lib/security-log";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!cronAuthorized(request)) {
    logSecurityEvent("cron_unauthorized", { job: "kadaluwarsa" });
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ skipped: "Supabase belum dikonfigurasi" });
  }
  const { data, error } = await supabase.rpc("expire_orders");
  if (error) {
    logSecurityEvent("cron_failed", { job: "kadaluwarsa", code: error.code ?? null });
    return NextResponse.json({ error: "Cron gagal dijalankan." }, { status: 500 });
  }
  logSecurityEvent("cron_expire_orders", { expired: Number(data ?? 0) });
  return NextResponse.json({ expired: data ?? 0 });
}
