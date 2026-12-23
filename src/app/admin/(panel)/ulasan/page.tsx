import {
  hapusUlasan,
  sembunyikanUlasan,
  tampilkanUlasan,
} from "@/app/admin/(panel)/ulasan/actions";
import { StarRating } from "@/components/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Ulasan" };

interface AdminReviewRow {
  id: string;
  created_at: string;
  rating: number;
  komentar: string | null;
  nama_tampil: string;
  status: string;
  sumber: string;
  products: { nama: string } | null;
  orders: { kode: string } | null;
}

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const { supabase } = await requireAdminContext();

  let query = supabase
    .from("reviews")
    .select(
      "id, created_at, rating, komentar, nama_tampil, status, sumber, products(nama), orders(kode)",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  const { data } = await query;
  const reviews = (data ?? []) as unknown as AdminReviewRow[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">Ulasan</h1>
        <p className="text-sm text-brown/60">
          Ulasan pembeli untuk produk dan toko. Pembeli menulisnya dari halaman
          status pesanan setelah lunas. Sembunyikan bila isinya tidak pantas.
        </p>
      </div>

      <form method="get" className="flex flex-wrap gap-2 rounded-2xl border border-brown/10 bg-white p-3">
        <Select name="status" defaultValue={status ?? ""} className="max-w-44">
          <option value="">Semua status</option>
          <option value="tampil">Tampil</option>
          <option value="disembunyikan">Disembunyikan</option>
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-brown/10 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Waktu</th>
              <th className="px-4 py-2">Target</th>
              <th className="px-4 py-2">Rating</th>
              <th className="px-4 py-2">Ulasan</th>
              <th className="px-4 py-2">Nama</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {reviews.map((review) => (
              <tr key={review.id} className="align-top hover:bg-cream/60">
                <td className="px-4 py-2 text-xs text-brown/50">
                  {formatDateTime(review.created_at)}
                </td>
                <td className="px-4 py-2">
                  <p className="font-semibold">
                    {review.products?.nama ?? "Lapau 10.000 (toko)"}
                  </p>
                  {review.orders?.kode ? (
                    <p className="text-xs text-brown/40">{review.orders.kode}</p>
                  ) : null}
                </td>
                <td className="px-4 py-2">
                  <StarRating value={review.rating} />
                </td>
                <td className="max-w-72 px-4 py-2 text-brown/80">
                  {review.komentar || <span className="text-brown/40">Tanpa komentar</span>}
                </td>
                <td className="px-4 py-2">{review.nama_tampil || "-"}</td>
                <td className="px-4 py-2">
                  <div className="flex flex-col gap-1">
                    <Badge tone={review.status === "tampil" ? "leaf" : "neutral"}>
                      {review.status}
                    </Badge>
                    <span className="text-[10px] uppercase tracking-wide text-brown/40">
                      {review.sumber === "langsung" ? "tanpa pesanan" : "dari pesanan"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <form
                      action={
                        review.status === "tampil"
                          ? sembunyikanUlasan
                          : tampilkanUlasan
                      }
                    >
                      <input type="hidden" name="id" value={review.id} />
                      <button
                        type="submit"
                        className="text-xs font-semibold text-brown/60 hover:text-brown"
                      >
                        {review.status === "tampil" ? "Sembunyikan" : "Tampilkan"}
                      </button>
                    </form>
                    <form action={hapusUlasan}>
                      <input type="hidden" name="id" value={review.id} />
                      <button
                        type="submit"
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Hapus
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {reviews.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-brown/50">
                  Belum ada ulasan.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
