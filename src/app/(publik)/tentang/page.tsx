import { OpenReviewForm } from "@/components/open-review-form";
import { ReviewList } from "@/components/review-list";
import { StarRating } from "@/components/star-rating";
import { getStoreRating, getStoreReviews } from "@/lib/data/reviews";
import { getSettings } from "@/lib/data/settings";
import { formatRating } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 300;

export const metadata = { title: "Tentang" };

export default async function TentangPage() {
  const [settings, storeRating, storeReviews] = await Promise.all([
    getSettings(),
    getStoreRating(),
    getStoreReviews(5),
  ]);
  const contact = waLink(
    settings.no_wa_utama,
    "Halo Lapau 10.000, saya mau bertanya.",
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
        Tentang
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
        Pusat kuliner serba Rp10.000
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brown/75">
        Lapau 10.000 menjual makanan dan minuman titipan mitra UMKM dengan satu
        harga jual: Rp10.000 per porsi. Mitra menitipkan produknya, Lapau
        mengurus katalog, pesanan, dan pengantaran.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Cara kerja titipan</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm text-brown/75">
            <li>Mitra mengajukan produk lewat form Jadi Mitra.</li>
            <li>Admin meninjau, lalu menerima atau menolak.</li>
            <li>Produk diterima tampil di katalog dengan stok harian.</li>
            <li>Setelah terjual, komisi mitra direkap per periode.</li>
          </ol>
        </section>
        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Harga dan komisi</h2>
          <p className="mt-3 text-sm text-brown/75">
            Harga jual seragam Rp10.000 per porsi. Komisi mitra = Rp10.000
            dikurangi harga mitra yang disepakati. Sisa selisihnya menjadi
            bagian Lapau 10.000.
          </p>
        </section>
        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Pengiriman</h2>
          <p className="mt-3 text-sm text-brown/75">
            Antar memakai GoSend per gelombang, ongkir sesuai zona kecamatan di
            Kota Padang. Bisa juga ambil di tempat tanpa ongkir. Minimal
            pemesanan dan ambang gratis ongkir diatur admin.
          </p>
        </section>
        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Data dan privasi</h2>
          <p className="mt-3 text-sm text-brown/75">
            Kami hanya menyimpan nama, nomor HP, alamat, dan catatan pesanan
            untuk memproses pembayaran dan pengiriman. Bukti transfer dipakai
            untuk konfirmasi. Halaman status memakai token rahasia agar
            pesananmu tidak bisa dilihat orang lain.
          </p>
        </section>
      </div>

      <section className="mt-8 rounded-3xl border border-brown/10 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Ulasan pembeli</h2>
          {storeRating.jumlah > 0 ? (
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl font-bold">
                {formatRating(storeRating.rata_rata)}
              </span>
              <div>
                <StarRating value={storeRating.rata_rata} />
                <p className="text-xs text-brown/50">
                  {storeRating.jumlah} ulasan
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-brown/50">Belum ada ulasan.</p>
          )}
        </div>
        <div className="mt-3">
          <ReviewList reviews={storeReviews} />
        </div>
        <div className="mt-5 border-t border-brown/10 pt-5">
          <h3 className="font-display text-base font-semibold">
            Tulis ulasan untuk Lapau 10.000
          </h3>
          <p className="mt-1 text-xs text-brown/60">
            Boleh tanpa memesan. Ulasan tampil setelah disetujui admin.
          </p>
          <div className="mt-3 max-w-md">
            <OpenReviewForm productId={null} targetLabel="Lapau 10.000" />
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-3xl bg-brown p-6 text-cream">
        <h2 className="font-display text-xl font-bold">Kontak</h2>
        <p className="mt-2 text-sm text-cream/75">
          {settings.alamat_toko || "Alamat toko belum diatur"}.
        </p>
        <p className="text-sm text-cream/75">
          Jam buka {settings.jam_buka || "-"} sampai {settings.jam_tutup || "-"}.
        </p>
        {contact ? (
          <a
            href={contact}
            className="mt-4 inline-flex rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-soft"
          >
            WhatsApp {settings.no_wa_utama}
          </a>
        ) : (
          <p className="mt-2 text-sm text-cream/60">Nomor WhatsApp belum diatur.</p>
        )}
      </section>
    </div>
  );
}
