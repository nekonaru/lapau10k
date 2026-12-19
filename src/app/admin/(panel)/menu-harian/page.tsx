import {
  aturKetersediaan,
  aturStokHarian,
} from "@/app/admin/(panel)/menu-harian/actions";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatDate, formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Menu harian" };

export default async function DailyMenuPage() {
  const { supabase } = await requireAdminContext();
  const { data } = await supabase
    .from("products")
    .select("*, categories(nama)")
    .neq("status", "arsip")
    .order("nama");
  const products = (data ?? []) as Product[];

  const menuText = [
    `MENU LAPAU 10.000 - ${formatDate(new Date())}`,
    "Semua Rp10.000 per porsi",
    ...products
      .filter(
        (product) =>
          product.tersedia_hari_ini &&
          product.stok_harian > 0 &&
          product.status === "aktif",
      )
      .map((product) => `- ${product.nama} (stok ${product.stok_harian})`),
  ].join("\n");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Menu harian</h1>
          <p className="text-sm text-brown/60">
            Tandai produk tersedia atau habis, atur stok hari ini. Stok direset
            otomatis tiap pagi oleh cron.
          </p>
        </div>
        <CopyButton text={menuText} label="Salin menu hari ini" />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-brown/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Produk</th>
              <th className="px-4 py-2">Kategori</th>
              <th className="px-4 py-2">Harga</th>
              <th className="px-4 py-2">Stok hari ini</th>
              <th className="px-4 py-2">Ketersediaan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-2">
                  <p className="font-semibold">{product.nama}</p>
                  <p className="text-xs text-brown/50">
                    stok default {product.stok_default}
                  </p>
                </td>
                <td className="px-4 py-2">{product.categories?.nama ?? "-"}</td>
                <td className="px-4 py-2">{formatRupiah(Number(product.harga_jual))}</td>
                <td className="px-4 py-2">
                  <form action={aturStokHarian} className="flex items-center gap-1">
                    <input type="hidden" name="id" value={product.id} />
                    <Input
                      name="stok_harian"
                      type="number"
                      min={0}
                      max={1000}
                      defaultValue={product.stok_harian}
                      className="w-20 px-2 py-1"
                      aria-label="Stok hari ini"
                    />
                    <Button type="submit" variant="outline" size="sm">
                      Set
                    </Button>
                  </form>
                </td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={product.tersedia_hari_ini ? "leaf" : "neutral"}>
                      {product.tersedia_hari_ini ? "tersedia" : "tidak tersedia"}
                    </Badge>
                    <form action={aturKetersediaan}>
                      <input type="hidden" name="id" value={product.id} />
                      <input
                        type="hidden"
                        name="tersedia"
                        value={product.tersedia_hari_ini ? "0" : "1"}
                      />
                      <Button type="submit" variant="outline" size="sm">
                        {product.tersedia_hari_ini ? "Tandai habis" : "Tandai tersedia"}
                      </Button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-brown/50">
                  Belum ada produk.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
