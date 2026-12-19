import { hapusKategori, simpanKategori } from "@/app/admin/(panel)/kategori/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kategori" };

const errors: Record<string, string> = {
  nama: "Nama kategori wajib diisi.",
  dipakai: "Kategori masih dipakai produk, pindahkan produknya dulu.",
};

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { supabase } = await requireAdminContext();
  const { data } = await supabase.from("categories").select("id, nama, slug, urutan").order("urutan");
  const categories = (data ?? []) as Category[];

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Kategori</h1>
        <p className="text-sm text-brown/60">
          Urutan kecil tampil lebih dulu di katalog.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errors[error] ?? "Terjadi kesalahan."}
        </p>
      ) : null}

      <section className="rounded-2xl border border-brown/10 bg-white p-4">
        <h2 className="font-display text-lg font-semibold">Tambah kategori</h2>
        <form action={simpanKategori} className="mt-3 flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1">
            <Field label="Nama" htmlFor="nama-baru">
              <Input id="nama-baru" name="nama" required />
            </Field>
          </div>
          <div className="w-28">
            <Field label="Urutan" htmlFor="urutan-baru">
              <Input id="urutan-baru" name="urutan" type="number" defaultValue={categories.length + 1} />
            </Field>
          </div>
          <Button type="submit">Tambah</Button>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brown/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Nama</th>
              <th className="px-4 py-2">Slug</th>
              <th className="px-4 py-2">Urutan</th>
              <th className="px-4 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {categories.map((category) => (
              <tr key={category.id}>
                <td className="px-4 py-2" colSpan={4}>
                  <div className="flex flex-wrap items-center gap-3">
                    <form action={simpanKategori} className="flex flex-1 flex-wrap items-center gap-2">
                      <input type="hidden" name="id" value={category.id} />
                      <Input name="nama" defaultValue={category.nama} className="max-w-48" aria-label="Nama kategori" />
                      <Input
                        name="urutan"
                        type="number"
                        defaultValue={category.urutan}
                        className="max-w-20"
                        aria-label="Urutan"
                      />
                      <span className="text-xs text-brown/40">/{category.slug}</span>
                      <Button type="submit" variant="outline" size="sm">
                        Simpan
                      </Button>
                    </form>
                    <form action={hapusKategori}>
                      <input type="hidden" name="id" value={category.id} />
                      <button type="submit" className="text-xs font-semibold text-red-600 hover:underline">
                        Hapus
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-brown/50" colSpan={4}>
                  Belum ada kategori.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </div>
  );
}
