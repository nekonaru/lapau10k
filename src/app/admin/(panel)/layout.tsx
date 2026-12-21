import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { requireAdminContext } from "@/lib/auth";
import Link from "next/link";

interface ShiftRow {
  id: string;
  nama_shift: string;
  jam_mulai: string;
  jam_selesai: string;
}

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { admin, supabase } = await requireAdminContext();
  const { data } = await supabase
    .from("admin_shifts")
    .select("id, nama_shift, jam_mulai, jam_selesai")
    .order("jam_mulai");
  const shifts = (data ?? []) as ShiftRow[];
  const shift = shifts.find((entry) => entry.id === admin.shiftId);

  return (
    <div className="min-h-screen">
      <header className="border-b border-brown/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-deep font-display text-xs font-bold text-white">
              10K
            </span>
            <div>
              <p className="font-display text-base font-bold leading-tight">
                Lapau 10.000
              </p>
              <p className="text-[11px] text-brown/50">Panel admin</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="hidden text-right sm:block">
              <p className="font-semibold">{admin.nama}</p>
              <p className="text-[11px] text-brown/50">
                {shift
                  ? `${shift.nama_shift} ${shift.jam_mulai.slice(0, 5)}-${shift.jam_selesai.slice(0, 5)}`
                  : "Tanpa shift"}
              </p>
            </div>
            <Link
              href="/"
              className="hidden min-h-10 items-center rounded-full border border-brown/20 px-4 text-xs font-semibold hover:bg-cream-deep sm:inline-flex"
            >
              Lihat toko
            </Link>
            <form action={logout}>
              <Button variant="outline" size="sm" type="submit">
                Keluar
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-6">
            <AdminNav />
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <div className="mb-4 max-w-full overflow-x-auto lg:hidden">
            <AdminNav orientation="horizontal" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
