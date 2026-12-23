import Link from "next/link";
import { DemoNotice } from "@/components/demo-notice";
import { ProductCard } from "@/components/product-card";
import { StarRating } from "@/components/star-rating";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories, getProducts } from "@/lib/data/catalog";
import { getStoreRating, getRecentReviews } from "@/lib/data/reviews";
import { getZones } from "@/lib/data/settings";
import { formatRating } from "@/lib/format";
import { isProductAvailable } from "@/lib/types";

export const revalidate = 60;

const steps = [
  {
    title: "Pilih menu",
    body: "Semua menu serba Rp10.000. Stok yang tampil adalah sisa hari ini.",
  },
  {
    title: "Isi data pesanan",
    body: "Antar per gelombang atau ambil di tempat, lengkap dengan patokan alamat.",
  },
  {
    title: "Transfer lalu konfirmasi",
    body: "Bayar via transfer atau QRIS, kirim bukti lewat WhatsApp, admin menandai lunas.",
  },
];

export default async function HomePage() {
  const [products, categories, zones, storeRating, recentReviews] =
    await Promise.all([
      getProducts(),
      getCategories(),
      getZones(),
      getStoreRating(),
      getRecentReviews(3),
    ]);
  const featured = products.filter(isProductAvailable).slice(0, 4);
  const countByCategory = new Map<string, number>();
  for (const product of products) {
    if (!product.category_id) continue;
    countByCategory.set(
      product.category_id,
      (countByCategory.get(product.category_id) ?? 0) + 1,
    );
  }

  return (
    <div>
      <DemoNotice />

      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-10 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-16 lg:pt-16">
          <div>
            <p className="animate-rise text-xs font-bold uppercase tracking-[0.25em] text-orange-deep">
              Warung titipan UMKM, Padang
            </p>
            <h1 className="animate-rise delay-1 mt-4 font-display text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
              Semua <span className="text-orange-deep">Rp10.000</span>, dari
              dapur UMKM Padang.
            </h1>
            <p className="animate-rise delay-2 mt-5 max-w-xl text-base leading-relaxed text-brown/75">
              Makanan dan minuman titipan mitra UMKM dikumpulkan di satu tempat.
              Pesan online, antar lewat GoSend per gelombang, atau ambil
              langsung di Lapau 10.000.
            </p>
            <div className="animate-rise delay-3 mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/katalog" size="lg">
                Lihat menu hari ini
              </ButtonLink>
              <ButtonLink href="/jadi-mitra" variant="outline" size="lg">
                Titipkan produkmu
              </ButtonLink>
            </div>
            <ul className="animate-rise delay-4 mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-brown/70">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-orange" />
                Harga seragam Rp10.000
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-leaf" />
                {zones.length > 0
                  ? `Antar ${zones.length} kecamatan`
                  : "Antar area Padang"}
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-brown" />
                Bisa ambil di tempat
              </li>
            </ul>
          </div>

          <div className="animate-rise delay-2 relative mx-auto w-full max-w-md">
            <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border border-brown/10 bg-cream-deep">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-orange/90" />
              <div className="absolute -bottom-14 -left-10 h-44 w-44 rounded-full bg-leaf/25" />
              <div className="absolute inset-6 rounded-[2rem] border border-dashed border-brown/20" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="animate-float grid h-52 w-52 place-items-center rounded-full bg-white shadow-xl">
                  <div className="text-center">
                    <p className="font-display text-5xl font-bold text-orange-deep">
                      10K
                    </p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.25em] text-brown/60">
                      serba Rp10.000
                    </p>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-6 right-6 rounded-2xl bg-brown px-4 py-3 text-cream shadow-lg">
                <p className="text-[10px] uppercase tracking-wide text-cream/60">
                  dari dapur
                </p>
                <p className="font-display text-sm font-bold">UMKM Padang</p>
              </div>
              <div className="absolute left-6 top-6 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brown shadow-sm">
                Titipan mitra
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-brown/10 bg-white/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-4">
          <span className="mr-1 text-xs font-bold uppercase tracking-wide text-brown/50">
            Kategori
          </span>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/katalog?kategori=${category.slug}`}
              className="rounded-full border border-brown/15 bg-white px-4 py-1.5 text-sm font-medium transition-colors hover:border-orange-deep hover:text-orange-deep"
            >
              {category.nama}
              {(countByCategory.get(category.id) ?? 0) > 0 ? (
                <span className="ml-1.5 text-xs text-brown/40">
                  {countByCategory.get(category.id)}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </section>

      <section className="reveal mx-auto max-w-6xl px-4 py-10">
        <SectionHeading
          eyebrow="Hari ini"
          title="Menu pilihan"
          description="Stok harian terbatas dan direset setiap pagi."
          action={
            <ButtonLink href="/katalog" variant="outline" size="sm">
              Lihat semua
            </ButtonLink>
          }
        />
        {featured.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-brown/20 bg-white/60 p-10 text-center">
            <p className="font-display text-lg font-semibold">
              Belum ada menu tersedia hari ini
            </p>
            <p className="mt-1 text-sm text-brown/60">
              Cek lagi nanti, atau lihat seluruh katalog.
            </p>
            <ButtonLink href="/katalog" variant="outline" size="sm" className="mt-4">
              Buka katalog
            </ButtonLink>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index === 0} />
            ))}
          </div>
        )}
      </section>

      {recentReviews.length > 0 ? (
        <section className="reveal mx-auto max-w-6xl px-4 py-10">
          <div className="rounded-[2rem] border border-brown/10 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
                  Kata pembeli
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                  Ulasan dari pelanggan
                </h2>
              </div>
              {storeRating.jumlah > 0 ? (
                <div className="flex items-center gap-3">
                  <span className="font-display text-4xl font-bold">
                    {formatRating(storeRating.rata_rata)}
                  </span>
                  <div>
                    <StarRating value={storeRating.rata_rata} />
                    <p className="text-xs text-brown/50">
                      {storeRating.jumlah} ulasan toko
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {recentReviews.map((review) => (
                <blockquote
                  key={review.id}
                  className="rounded-2xl bg-cream p-4 text-sm"
                >
                  <StarRating value={review.rating} />
                  {review.komentar ? (
                    <p className="mt-2 leading-relaxed text-brown/80">
                      &ldquo;{review.komentar}&rdquo;
                    </p>
                  ) : null}
                  <footer className="mt-2 text-xs font-semibold text-brown/50">
                    {review.nama_tampil || "Pembeli"}
                    {review.target_nama ? (
                      <span className="font-normal"> untuk {review.target_nama}</span>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="reveal mx-auto max-w-6xl px-4 py-10">
        <SectionHeading
          eyebrow="Cara pesan"
          title="Tiga langkah, tanpa ketik manual di WhatsApp"
        />
        <ol className="mt-6 grid overflow-hidden rounded-3xl border border-brown/10 bg-white md:grid-cols-3 md:divide-x md:divide-brown/10">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4 border-b border-brown/10 p-6 last:border-b-0 md:border-b-0">
              <span aria-hidden className="font-display text-3xl font-bold text-orange/40">
                0{index + 1}
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-brown/70">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="reveal mx-auto max-w-6xl px-4 py-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-brown px-6 py-10 text-cream sm:px-10">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-4 -top-12 select-none font-display text-[10rem] leading-none text-cream/5"
          >
            10K
          </span>
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-soft">
                Untuk mitra UMKM
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Punya produk makanan atau minuman? Titipkan di Lapau 10.000.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/70">
                Ajukan produk lewat website. Sistem langsung mengecek apakah
                jenis produknya sudah ada di katalog.
              </p>
            </div>
            <ButtonLink
              href="/jadi-mitra"
              size="lg"
              className="bg-cream text-brown hover:bg-white"
            >
              Ajukan produk
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
