import Link from "next/link";
import { DemoNotice } from "@/components/demo-notice";
import { ProductCard } from "@/components/product-card";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories, getProducts } from "@/lib/data/catalog";
import { getSettings } from "@/lib/data/settings";
import { isProductAvailable } from "@/lib/types";

export const dynamic = "force-dynamic";

const steps = [
  {
    title: "Pilih menu",
    body: "Semua menu serba Rp10.000. Stok yang tampil adalah stok hari ini.",
  },
  {
    title: "Isi data pesanan",
    body: "Pilih antar per gelombang atau ambil di tempat, lalu isi alamat dan patokan.",
  },
  {
    title: "Transfer dan konfirmasi",
    body: "Bayar via transfer atau QRIS, kirim bukti lewat WhatsApp, admin menandai lunas.",
  },
];

export default async function HomePage() {
  const [products, categories, settings] = await Promise.all([
    getProducts(),
    getCategories(),
    getSettings(),
  ]);
  const featured = products.filter(isProductAvailable).slice(0, 4);

  return (
    <div>
      <DemoNotice />
      <section>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <span className="inline-flex items-center rounded-full bg-orange/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange">
              {settings.tagline || "Pusat kuliner serba Rp10.000"}
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
              Semua <span className="text-orange">Rp10.000</span>, dari dapur
              UMKM Padang.
            </h1>
            <p className="mt-4 max-w-xl text-brown/70">
              Makanan dan minuman titipan mitra UMKM, dikumpulkan di satu
              tempat. Pesan online, antar ke rumah lewat GoSend atau ambil di
              tempat.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/katalog" size="lg">
                Lihat menu hari ini
              </ButtonLink>
              <ButtonLink href="/jadi-mitra" variant="outline" size="lg">
                Titipkan produkmu
              </ButtonLink>
            </div>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
              {[
                ["Rp10.000", "harga seragam"],
                ["11 kecamatan", "jangkauan antar"],
                ["2 shift", "admin siap bantu"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-brown/10 bg-white/60 px-2 py-3"
                >
                  <dt className="font-display text-sm font-bold text-orange">
                    {value}
                  </dt>
                  <dd className="mt-0.5 text-[11px] text-brown/60">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border border-brown/10 bg-cream-deep">
              <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-orange/80" />
              <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-leaf/30" />
              <div className="absolute left-1/2 top-1/2 grid h-52 w-52 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-xl">
                <div className="text-center">
                  <p className="font-display text-5xl font-bold text-orange">
                    10K
                  </p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.25em] text-brown/60">
                    serba Rp10.000
                  </p>
                </div>
              </div>
              <div className="absolute bottom-6 right-6 rounded-2xl bg-brown px-4 py-3 text-cream shadow-lg">
                <p className="text-[10px] uppercase tracking-wide text-cream/60">
                  dari dapur
                </p>
                <p className="font-display text-sm font-bold">UMKM Padang</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/katalog?kategori=${category.slug}`}
              className="rounded-full border border-brown/15 bg-white px-4 py-1.5 text-sm font-medium transition hover:border-orange hover:text-orange"
            >
              {category.nama}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <SectionHeading
          eyebrow="Hari ini"
          title="Menu pilihan"
          description="Stok harian terbatas, tersedia selama persediaan hari ini ada."
          action={
            <ButtonLink href="/katalog" variant="outline" size="sm">
              Lihat semua
            </ButtonLink>
          }
        />
        {featured.length === 0 ? (
          <p className="mt-6 rounded-3xl border border-dashed border-brown/20 bg-white/60 p-8 text-center text-sm text-brown/60">
            Belum ada menu tersedia hari ini.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <SectionHeading
          eyebrow="Cara pesan"
          title="Tiga langkah, tanpa ketik manual di WhatsApp"
        />
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-3xl border border-brown/10 bg-white p-5"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-orange font-display text-sm font-bold text-white">
                {index + 1}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold">
                {step.title}
              </h3>
              <p className="mt-1 text-sm text-brown/70">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-[2rem] bg-brown px-6 py-10 text-cream sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-soft">
                Untuk mitra UMKM
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Punya produk makanan atau minuman? Titipkan di Lapau 10.000.
              </h2>
              <p className="mt-2 text-sm text-cream/70">
                Ajukan produk lewat website. Sistem langsung mengecek apakah
                jenis produknya sudah ada di katalog.
              </p>
            </div>
            <ButtonLink href="/jadi-mitra" variant="primary" size="lg">
              Ajukan produk
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
