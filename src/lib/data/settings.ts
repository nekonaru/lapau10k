import { demoShifts, demoSettings, demoZones } from "@/lib/demo/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminShift, SettingsMap, ShippingZone } from "@/lib/types";

export async function getSettings(): Promise<SettingsMap> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoSettings;
  const { data } = await supabase.from("settings").select("key, value");
  const map: SettingsMap = {};
  for (const row of data ?? []) {
    map[row.key as string] = (row.value as string | null) ?? "";
  }
  return map;
}

export function getSetting(
  settings: SettingsMap,
  key: string,
  fallback = "",
): string {
  return settings[key] || fallback;
}

export async function getZones(): Promise<ShippingZone[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoZones;
  const { data } = await supabase
    .from("shipping_zones")
    .select("id, nama_zona, tarif")
    .order("nama_zona");
  return (data as ShippingZone[] | null) ?? [];
}

export async function getAdminShifts(): Promise<AdminShift[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoShifts;
  const { data } = await supabase
    .from("admin_shifts")
    .select("id, nama_shift, no_wa, jam_mulai, jam_selesai, aktif")
    .order("jam_mulai");
  return (data as AdminShift[] | null) ?? [];
}

function minutesOf(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function shiftIsActiveNow(shift: AdminShift, now = new Date()): boolean {
  const jakarta = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  const current = minutesOf(jakarta);
  const start = minutesOf(shift.jam_mulai);
  const end = minutesOf(shift.jam_selesai);
  return start <= end
    ? current >= start && current < end
    : current >= start || current < end;
}

export async function getActiveShift(now = new Date()): Promise<AdminShift | null> {
  const shifts = (await getAdminShifts()).filter((entry) => entry.aktif);
  if (shifts.length === 0) return null;
  return shifts.find((entry) => shiftIsActiveNow(entry, now)) ?? shifts[0];
}
