import { getSettings } from "@/lib/data/settings";
import { waLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kebijakan privasi" };

export default async function PrivacyPage() {
  const settings = await getSettings();
  const contact = waLink(
    settings.no_wa_utama,
    "Halo Lapau 10.000, saya soal data pribadi saya.",
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
        Privasi
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold">Kebijakan privasi</h1>
      <p className="mt-2 text-sm text-brown/60">
        Ringkas dan sesuai data yang benar-benar dikumpulkan website ini.
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-brown/80">
        <section>
          <h2 className="font-display text-xl font-semibold text-brown">Data yang dikumpulkan</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Saat memesan: nama, nomor HP, alamat, patokan, link peta bila diisi, catatan pesanan, dan rincian pesanan.</li>
            <li>Saat transfer: bukti transfer yang kamu kirim lewat WhatsApp.</li>
            <li>Saat mengajukan mitra: nama usaha, nomor WA, email dan alamat bila diisi, data produk, serta foto produk.</li>
            <li>Cookie login hanya untuk akun admin, bukan pelacakan iklan.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-brown">Dipakai untuk apa</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Memproses pesanan, pembayaran, dan pengiriman.</li>
            <li>Menghubungimu lewat WhatsApp soal pesanan.</li>
            <li>Meninjau pengajuan produk mitra.</li>
            <li>Rekap penjualan dan komisi mitra.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-brown">Berbagi data</h2>
          <p className="mt-2">
            Data pengiriman (nama, nomor HP, alamat) dipakai untuk memesan kurir
            saat pesanan diantar. Data tidak dijual dan tidak dipakai untuk iklan.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-brown">Penyimpanan dan akses</h2>
          <p className="mt-2">
            Data disimpan di database website dan hanya bisa diakses admin yang
            login. Halaman status pesanan memakai kode dan token rahasia, jadi
            orang lain tidak bisa membuka pesananmu.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-brown">Hapus data</h2>
          <p className="mt-2">
            Minta penghapusan data dengan menghubungi admin. Data pesanan yang
            masih dipakai untuk rekap pembayaran mitra bisa disimpan lebih lama
            sampai kewajiban pembayaran selesai.
          </p>
        </section>

        {contact ? (
          <p>
            Pertanyaan soal data:{" "}
            <a href={contact} className="font-semibold text-orange-deep underline">
              hubungi admin via WhatsApp
            </a>
            .
          </p>
        ) : null}
      </div>
    </div>
  );
}
