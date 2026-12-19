import { simpanShift } from "@/app/admin/(panel)/shift/actions";
import { Checkbox, Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { requireAdminContext } from "@/lib/auth";
import type { AdminShift } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Shift admin" };

export default async function ShiftsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { supabase } = await requireAdminContext();
  const { data } = await supabase
    .from("admin_shifts")
    .select("id, nama_shift, no_wa, jam_mulai, jam_selesai, aktif")
    .order("jam_mulai");
  const shifts = (data ?? []) as AdminShift[];

  return (
    <div className="max-w-4xl space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">Shift admin</h1>
        <p className="text-sm text-brown/60">
          Nomor WhatsApp shift aktif dipakai tombol Lanjut ke WhatsApp. Akun
          login tiap shift dibuat lewat Supabase Auth lalu dihubungkan di tabel
          admin_users.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Nama shift wajib diisi.
        </p>
      ) : null}

      {shifts.map((shift) => (
        <form
          key={shift.id}
          action={simpanShift}
          className="grid gap-3 rounded-2xl border border-brown/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
        >
          <input type="hidden" name="id" value={shift.id} />
          <Field label="Nama shift" htmlFor={`nama-${shift.id}`}>
            <Input id={`nama-${shift.id}`} name="nama_shift" defaultValue={shift.nama_shift} />
          </Field>
          <Field label="Nomor WhatsApp" htmlFor={`wa-${shift.id}`}>
            <Input id={`wa-${shift.id}`} name="no_wa" defaultValue={shift.no_wa} placeholder="62812..." />
          </Field>
          <Field label="Mulai" htmlFor={`mulai-${shift.id}`}>
            <Input id={`mulai-${shift.id}`} name="jam_mulai" type="time" defaultValue={shift.jam_mulai.slice(0, 5)} />
          </Field>
          <Field label="Selesai" htmlFor={`selesai-${shift.id}`}>
            <Input id={`selesai-${shift.id}`} name="jam_selesai" type="time" defaultValue={shift.jam_selesai.slice(0, 5)} />
          </Field>
          <div className="flex flex-col gap-2">
            <Checkbox name="aktif" label="Aktif" defaultChecked={shift.aktif} />
            <Button type="submit" variant="outline" size="sm">
              Simpan
            </Button>
          </div>
        </form>
      ))}

      <form
        action={simpanShift}
        className="grid gap-3 rounded-2xl border border-dashed border-brown/20 bg-white/60 p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
      >
        <Field label="Nama shift baru" htmlFor="nama-baru">
          <Input id="nama-baru" name="nama_shift" required />
        </Field>
        <Field label="Nomor WhatsApp" htmlFor="wa-baru">
          <Input id="wa-baru" name="no_wa" placeholder="62812..." />
        </Field>
        <Field label="Mulai" htmlFor="mulai-baru">
          <Input id="mulai-baru" name="jam_mulai" type="time" defaultValue="08:00" />
        </Field>
        <Field label="Selesai" htmlFor="selesai-baru">
          <Input id="selesai-baru" name="jam_selesai" type="time" defaultValue="15:00" />
        </Field>
        <div className="flex flex-col gap-2">
          <Checkbox name="aktif" label="Aktif" defaultChecked />
          <Button type="submit" size="sm">
            Tambah shift
          </Button>
        </div>
      </form>

      <div className="rounded-2xl bg-cream-deep p-4 text-xs text-brown/70">
        <p className="font-semibold text-brown">Membuat akun login shift</p>
        <p className="mt-1">
          Buat user di Supabase Auth, lalu jalankan:
        </p>
        <pre className="mt-2 overflow-x-auto rounded-xl bg-brown p-3 text-[11px] text-cream">
{`insert into public.admin_users (id, nama, shift_id)
values ('<auth-user-id>', 'Nama Admin', '<shift-id>');`}
        </pre>
      </div>
    </div>
  );
}
