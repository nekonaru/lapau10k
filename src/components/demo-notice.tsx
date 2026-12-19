import { isSupabaseConfigured } from "@/lib/env";

export function DemoNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="border-b border-orange/20 bg-orange/10 px-4 py-2 text-center text-xs font-medium text-brown/80">
      Mode demo: Supabase belum dikonfigurasi, data di halaman ini adalah
      contoh.
    </div>
  );
}
