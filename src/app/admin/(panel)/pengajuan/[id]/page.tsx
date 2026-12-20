import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  simpanCatatanPengajuan,
  terimaPengajuan,
  tolakPengajuan,
} from "@/app/admin/(panel)/pengajuan/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatDateTime, formatRupiah } from "@/lib/format";
import type { PartnerSubmission, Product } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata = { title: "Detail pengajuan" };

export default async function SubmissionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const { supabase } = await requireAdminContext();

  const { data } = await supabase
    .from("partner_submissions")
    .select("*, categories(id, nama)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const submission = data as PartnerSubmission;

  let similar: Product | null = null;
  if (submission.produk_mirip_id) {
    const { data: product } = await supabase
      .from("products")
      .select("*, categories(nama), partners(nama)")
      .eq("id", submission.produk_mirip_id)
      .maybeSingle();
    similar = (product as Product | null) ?? null;
  }

  let fotoUrl: string | null = null;
  if (submission.foto_url) {
    if (submission.foto_url.startsWith("http")) {
      fotoUrl = submission.foto_url;
    } else {
      const { data: signed } = await supabase.storage
        .from("pengajuan")
        .createSignedUrl(submission.foto_url, 3600);
      fotoUrl = signed?.signedUrl ?? null;
    }
  }

  const wa = waLink(
    submission.no_wa,
    `Halo ${submission.nama_mitra}, ini admin Lapau 10.000 mengenai pengajuan produk ${submission.nama_produk}.`,
  );

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/pengajuan" className="text-sm text-brown/50 hover:text-orange-deep">
          Kembali ke pengajuan
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-bold">{submission.nama_produk}</h1>
          <Badge
            tone={
              submission.hasil_validasi === "lolos"
                ? "leaf"
                : submission.hasil_validasi === "abu-abu"
                  ? "orange"
                  : "red"
            }
          >
            {submission.hasil_validasi} {Number(submission.skor_kemiripan).toFixed(2)}
          </Badge>
          <Badge tone={submission.status === "menunggu" ? "brown" : submission.status === "diterima" ? "leaf" : "neutral"}>
            {submission.status}
          </Badge>
        </div>
        <p className="text-xs text-brown/50">
          Masuk {formatDateTime(submission.created_at)}
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Data mitra</h2>
            <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-brown/50">Nama</dt>
                <dd className="font-semibold">{submission.nama_mitra}</dd>
              </div>
              <div>
                <dt className="text-brown/50">WhatsApp</dt>
                <dd className="font-semibold">{submission.no_wa}</dd>
              </div>
              <div>
                <dt className="text-brown/50">Email</dt>
                <dd>{submission.email ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-brown/50">Alamat</dt>
                <dd>{submission.alamat ?? "-"}</dd>
              </div>
            </dl>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-orange/30 bg-white p-4">
              <h2 className="text-xs font-bold uppercase tracking-wide text-orange-deep">
                Diajukan
              </h2>
              {fotoUrl ? (
                <div className="relative mt-2 aspect-[4/3] overflow-hidden rounded-xl bg-cream-deep">
                  <Image src={fotoUrl} alt={submission.nama_produk} fill sizes="300px" className="object-cover" />
                </div>
              ) : null}
              <p className="mt-2 font-display text-lg font-semibold">{submission.nama_produk}</p>
              <p className="text-sm text-brown/60">Jenis: {submission.jenis_produk}</p>
              <p className="text-sm text-brown/60">Kategori: {submission.categories?.nama ?? "-"}</p>
              <p className="text-sm text-brown/60">Harga mitra: {formatRupiah(Number(submission.harga))}</p>
              <p className="text-sm text-brown/60">Titipan awal: {submission.jumlah_awal}</p>
              {submission.deskripsi ? (
                <p className="mt-2 text-sm text-brown/70">{submission.deskripsi}</p>
              ) : null}
              {submission.komposisi ? (
                <p className="mt-1 text-xs text-brown/50">Bahan: {submission.komposisi}</p>
              ) : null}
            </section>

            <section className="rounded-2xl border border-brown/10 bg-white p-4">
              <h2 className="text-xs font-bold uppercase tracking-wide text-brown/50">
                Produk mirip di katalog
              </h2>
              {similar ? (
                <>
                  {similar.foto_url ? (
                    <div className="relative mt-2 aspect-[4/3] overflow-hidden rounded-xl bg-cream-deep">
                      <Image src={similar.foto_url} alt={similar.nama} fill sizes="300px" className="object-cover" />
                    </div>
                  ) : null}
                  <p className="mt-2 font-display text-lg font-semibold">{similar.nama}</p>
                  <p className="text-sm text-brown/60">Jenis: {similar.jenis_produk}</p>
                  <p className="text-sm text-brown/60">Kategori: {similar.categories?.nama ?? "-"}</p>
                  <p className="text-sm text-brown/60">Harga jual: {formatRupiah(Number(similar.harga_jual))}</p>
                  <p className="text-sm text-brown/60">Mitra: {similar.partners?.nama ?? "-"}</p>
                  <Link href={`/admin/produk/${similar.id}`} className="mt-2 inline-block text-sm font-semibold text-orange-deep hover:underline">
                    Buka produk
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-sm text-brown/50">
                  Tidak ada produk pembanding tersimpan.
                </p>
              )}
            </section>
          </div>

          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Catatan internal</h2>
            <form action={simpanCatatanPengajuan} className="mt-3 space-y-2">
              <input type="hidden" name="id" value={submission.id} />
              <Textarea name="catatan_admin" defaultValue={submission.catatan_admin ?? ""} className="min-h-20" />
              <Button type="submit" variant="outline" size="sm">
                Simpan catatan
              </Button>
            </form>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Keputusan</h2>
            {submission.status === "menunggu" ? (
              <>
                <form action={terimaPengajuan} className="mt-3">
                  <input type="hidden" name="id" value={submission.id} />
                  <Button type="submit" className="w-full">
                    Terima pengajuan
                  </Button>
                  <p className="mt-1 text-[11px] text-brown/50">
                    Membuat mitra baru bila perlu dan draf produk di katalog.
                  </p>
                </form>
                <form action={tolakPengajuan} className="mt-4 space-y-2 border-t border-brown/10 pt-3">
                  <input type="hidden" name="id" value={submission.id} />
                  <Textarea name="catatan_admin" placeholder="Alasan penolakan (dikirim ke catatan)." className="min-h-16" />
                  <Button type="submit" variant="outline" size="sm" className="w-full text-red-600">
                    Tolak pengajuan
                  </Button>
                </form>
              </>
            ) : (
              <p className="mt-2 text-sm text-brown/60">
                Pengajuan sudah {submission.status}.
              </p>
            )}

            {wa ? (
              <a
                href={wa}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-brown/20 px-4 py-2 text-sm font-semibold hover:bg-cream"
              >
                Hubungi mitra via WhatsApp
              </a>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}
