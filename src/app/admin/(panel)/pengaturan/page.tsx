import Image from "next/image";
import {
  hapusQris,
  hapusZona,
  simpanPengaturan,
  simpanZona,
  unggahQris,
} from "@/app/admin/(panel)/pengaturan/actions";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import type { SettingsMap, ShippingZone } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Pengaturan" };

interface SettingField {
  key: string;
  label: string;
  type?: string;
  hint?: string;
  wide?: boolean;
  options?: Array<{ value: string; label: string }>;
}

const groups: Array<{ title: string; fields: SettingField[] }> = [
  {
    title: "Toko",
    fields: [
      { key: "nama_toko", label: "Nama toko" },
      { key: "tagline", label: "Tagline" },
      { key: "alamat_toko", label: "Alamat toko", wide: true },
      {
        key: "no_wa_utama",
        label: "Nomor WhatsApp utama",
        hint: "Format 62..., dipakai bila shift tidak punya nomor.",
      },
    ],
  },
  {
    title: "Jam dan pesanan",
    fields: [
      { key: "jam_buka", label: "Jam buka", type: "time" },
      { key: "jam_tutup", label: "Jam tutup", type: "time" },
      { key: "batas_pesanan", label: "Batas pesanan harian", type: "time" },
      { key: "minimal_porsi", label: "Minimal porsi antar", type: "number" },
      { key: "gratis_ongkir_min", label: "Gratis ongkir mulai (porsi)", type: "number" },
      { key: "batas_bayar_menit", label: "Batas waktu bayar (menit)", type: "number" },
      {
        key: "gelombang_antar",
        label: "Jam gelombang antar",
        hint: "Pisahkan dengan koma, contoh 11:00,15:00,18:00",
        wide: true,
      },
    ],
  },
  {
    title: "Pembayaran",
    fields: [
      { key: "bank_nama", label: "Nama bank" },
      { key: "bank_no_rekening", label: "Nomor rekening" },
      { key: "rekening_atas_nama", label: "Atas nama" },
    ],
  },
  {
    title: "Ulasan",
    fields: [
      {
        key: "moderasi_ulasan",
        label: "Ulasan tanpa pesanan",
        options: [
          { value: "0", label: "Langsung tampil" },
          { value: "1", label: "Tunggu persetujuan admin" },
        ],
        hint: "Ulasan dari pesanan selalu langsung tampil.",
        wide: true,
      },
    ],
  },
];

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const { supabase } = await requireAdminContext();
  const [{ data: settingsData }, { data: zonesData }] = await Promise.all([
    supabase.from("settings").select("key, value"),
    supabase.from("shipping_zones").select("id, nama_zona, tarif").order("nama_zona"),
  ]);
  const settings: SettingsMap = {};
  for (const row of settingsData ?? []) {
    settings[row.key as string] = (row.value as string | null) ?? "";
  }
  const zones = (zonesData ?? []) as ShippingZone[];

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Pengaturan</h1>
        <p className="text-sm text-brown/60">
          Berlaku langsung di website setelah disimpan.
        </p>
      </div>

      {ok ? (
        <p className="rounded-xl border border-leaf/30 bg-leaf-soft px-3 py-2 text-sm text-leaf">
          Pengaturan tersimpan.
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error === "zona"
            ? "Nama zona wajib diisi."
            : error === "qris"
              ? "Pilih file QRIS dulu."
              : error}
        </p>
      ) : null}

      <form action={simpanPengaturan} className="space-y-5">
        {groups.map((group) => (
          <section key={group.title} className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">{group.title}</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {group.fields.map((field) => (
                <div key={field.key} className={field.wide ? "sm:col-span-2" : undefined}>
                  <Field label={field.label} htmlFor={field.key} hint={field.hint}>
                    {field.options ? (
                      <Select
                        id={field.key}
                        name={field.key}
                        defaultValue={settings[field.key] ?? "0"}
                      >
                        {field.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        id={field.key}
                        name={field.key}
                        type={field.type ?? "text"}
                        defaultValue={settings[field.key] ?? ""}
                      />
                    )}
                  </Field>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="rounded-2xl border border-brown/10 bg-white p-4">
          <h2 className="font-display text-lg font-semibold">Status toko</h2>
          <div className="mt-3">
            <Checkbox
              name="toko_buka"
              label="Toko buka dan menerima pesanan"
              defaultChecked={settings.toko_buka !== "0"}
            />
          </div>
          <Button type="submit" className="mt-4">
            Simpan pengaturan
          </Button>
        </section>
      </form>

      <section className="rounded-2xl border border-brown/10 bg-white p-4">
        <h2 className="font-display text-lg font-semibold">QRIS</h2>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {settings.qris_url ? (
            <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-brown/10 bg-white">
              <Image src={settings.qris_url} alt="QRIS" fill sizes="96px" className="object-contain" />
            </div>
          ) : (
            <p className="text-sm text-brown/50">Belum ada gambar QRIS.</p>
          )}
          <form action={unggahQris} className="flex flex-wrap items-center gap-2">
            <Input name="qris" type="file" accept="image/jpeg,image/png,image/webp" className="max-w-56" />
            <Button type="submit" variant="outline" size="sm">
              Unggah QRIS
            </Button>
          </form>
          {settings.qris_url ? (
            <form action={hapusQris}>
              <button type="submit" className="text-xs font-semibold text-red-600 hover:underline">
                Hapus QRIS
              </button>
            </form>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-brown/10 bg-white p-4">
        <h2 className="font-display text-lg font-semibold">Zona ongkir</h2>
        <p className="text-xs text-brown/50">
          Tarif per kecamatan. Dipakai saat pembeli memilih antar.
        </p>
        <div className="mt-3 space-y-2">
          {zones.map((zone) => (
            <div key={zone.id} className="flex flex-wrap items-center gap-2">
              <form action={simpanZona} className="flex flex-1 flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={zone.id} />
                <Input name="nama_zona" defaultValue={zone.nama_zona} className="max-w-56" aria-label="Nama zona" />
                <Input
                  name="tarif"
                  type="number"
                  min={0}
                  defaultValue={Number(zone.tarif)}
                  className="max-w-28"
                  aria-label="Tarif"
                />
                <span className="text-xs text-brown/40">{formatRupiah(Number(zone.tarif))}</span>
                <Button type="submit" variant="outline" size="sm">
                  Simpan
                </Button>
              </form>
              <form action={hapusZona}>
                <input type="hidden" name="id" value={zone.id} />
                <button type="submit" className="text-xs font-semibold text-red-600 hover:underline">
                  Hapus
                </button>
              </form>
            </div>
          ))}
        </div>
        <form action={simpanZona} className="mt-4 flex flex-wrap items-center gap-2 border-t border-brown/10 pt-3">
          <Input name="nama_zona" placeholder="Nama kecamatan baru" className="max-w-56" aria-label="Nama zona baru" />
          <Input name="tarif" type="number" min={0} placeholder="Tarif" className="max-w-28" aria-label="Tarif zona baru" />
          <Button type="submit" size="sm">
            Tambah zona
          </Button>
        </form>
      </section>
    </div>
  );
}
