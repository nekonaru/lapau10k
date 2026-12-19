import { ubahStatusMitra } from "@/app/admin/(panel)/mitra/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminContext } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import type { Partner, Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Mitra" };

interface PartnerRow extends Partner {
  products: Pick<Product, "id" | "nama" | "status" | "harga_mitra">[];
}

export default async function AdminPartnersPage() {
  const { supabase } = await requireAdminContext();
  const { data } = await supabase
    .from("partners")
    .select("*, products(id, nama, status, harga_mitra)")
    .order("nama");
  const partners = (data ?? []) as unknown as PartnerRow[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">Mitra</h1>
        <p className="text-sm text-brown/60">
          {partners.length} mitra terdaftar. Mitra baru dibuat otomatis saat pengajuan diterima.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-brown/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Mitra</th>
              <th className="px-4 py-2">Kontak</th>
              <th className="px-4 py-2">Produk titipan</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {partners.map((partner) => (
              <tr key={partner.id} className="align-top hover:bg-cream/60">
                <td className="px-4 py-2">
                  <p className="font-semibold">{partner.nama}</p>
                  <p className="text-xs text-brown/50">{partner.alamat ?? "-"}</p>
                </td>
                <td className="px-4 py-2">
                  <p>{partner.no_wa}</p>
                  <p className="text-xs text-brown/50">{partner.email ?? ""}</p>
                </td>
                <td className="px-4 py-2">
                  <ul className="space-y-0.5">
                    {partner.products.length === 0 ? (
                      <li className="text-xs text-brown/50">Belum ada produk.</li>
                    ) : (
                      partner.products.map((product) => (
                        <li key={product.id} className="text-xs">
                          {product.nama}{" "}
                          <span className="text-brown/40">
                            ({product.status}, mitra {formatRupiah(Number(product.harga_mitra))})
                          </span>
                        </li>
                      ))
                    )}
                  </ul>
                </td>
                <td className="px-4 py-2">
                  <Badge tone={partner.status === "aktif" ? "leaf" : "neutral"}>
                    {partner.status}
                  </Badge>
                </td>
                <td className="px-4 py-2">
                  <form action={ubahStatusMitra}>
                    <input type="hidden" name="id" value={partner.id} />
                    <input type="hidden" name="status" value={partner.status} />
                    <Button type="submit" variant="outline" size="sm">
                      {partner.status === "aktif" ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
            {partners.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-brown/50">
                  Belum ada mitra.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
