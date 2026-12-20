import { PartnerForm } from "@/components/partner-form";
import { DemoNotice } from "@/components/demo-notice";
import { getCategories } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export const metadata = { title: "Jadi mitra titipan" };

const benefits = [
  "Produk tampil di katalog online Lapau 10.000.",
  "Pesanan dan pembayaran dicatat oleh admin.",
  "Validasi otomatis mencegah produk sejenis dari mitra lain.",
  "Rekap penjualan per periode untuk pembayaran komisi.",
];

export default async function JadiMitraPage() {
  const categories = await getCategories();

  return (
    <div>
      <DemoNotice />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
              Mitra UMKM
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
              Titipkan produkmu di Lapau 10.000
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-brown/70">
              Isi form pengajuan. Sistem langsung mencocokkan nama dan jenis
              produkmu dengan katalog yang sudah ada, jadi kamu tahu hasilnya
              sebelum admin meninjau.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex gap-2">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-leaf-soft text-xs font-bold text-leaf">
                    ✓
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl bg-cream-deep p-4 text-xs text-brown/70">
              <p className="font-semibold text-brown">Cara validasi bekerja</p>
              <p className="mt-1">
                Nama produk dinormalisasi, lalu dibandingkan dengan katalog
                memakai skor kemiripan. Skor rendah lolos, skor menengah
                dicek manual, skor tinggi atau jenis produk sama persis
                ditolak otomatis.
              </p>
            </div>
          </div>
          <PartnerForm categories={categories} />
        </div>
      </div>
    </div>
  );
}
