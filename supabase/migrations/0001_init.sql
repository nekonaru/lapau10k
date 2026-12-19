-- Lapau 10.000 initial schema
-- Run with: supabase db push, or paste into the Supabase SQL editor.

create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.normalize_text(input text)
returns text
language sql
immutable
as $$
  select trim(
    regexp_replace(
      regexp_replace(
        regexp_replace(lower(coalesce(input, '')), '[^a-z0-9\s]', ' ', 'g'),
        '\m(enak|premium|homemade|asli|nikmat|spesial|special|khas|lazat|lezat|gurih|fresh|segar|original|ori)\M',
        ' ',
        'gi'
      ),
      '\s+',
      ' ',
      'g'
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  no_wa text not null,
  email text,
  alamat text,
  status text not null default 'aktif' check (status in ('aktif', 'nonaktif')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  slug text not null unique,
  urutan int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid references public.partners(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  nama text not null,
  nama_normalisasi text not null default '',
  jenis_produk text not null default '',
  jenis_normalisasi text not null default '',
  slug text not null unique,
  deskripsi text,
  harga_mitra numeric not null default 0 check (harga_mitra >= 0),
  harga_jual numeric not null default 10000 check (harga_jual > 0),
  stok_default int not null default 0 check (stok_default >= 0),
  stok_harian int not null default 0 check (stok_harian >= 0),
  tersedia_hari_ini boolean not null default true,
  foto_url text,
  status text not null default 'aktif' check (status in ('aktif', 'habis', 'arsip')),
  created_at timestamptz not null default now()
);

create index products_nama_trgm on public.products using gin (nama_normalisasi gin_trgm_ops);
create index products_jenis_trgm on public.products using gin (jenis_normalisasi gin_trgm_ops);
create index products_partner_idx on public.products (partner_id);

create table public.shipping_zones (
  id uuid primary key default gen_random_uuid(),
  nama_zona text not null unique,
  tarif numeric not null default 0 check (tarif >= 0)
);

create table public.admin_shifts (
  id uuid primary key default gen_random_uuid(),
  nama_shift text not null,
  no_wa text not null default '',
  jam_mulai time not null default '08:00',
  jam_selesai time not null default '21:00',
  aktif boolean not null default true
);

create table public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  shift_id uuid references public.admin_shifts(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.settings (
  key text primary key,
  value text
);

create table public.partner_submissions (
  id uuid primary key default gen_random_uuid(),
  nama_mitra text not null,
  no_wa text not null,
  email text,
  alamat text,
  nama_produk text not null,
  jenis_produk text not null,
  category_id uuid references public.categories(id) on delete set null,
  deskripsi text,
  komposisi text,
  harga numeric not null default 0,
  jumlah_awal int not null default 0,
  foto_url text,
  status text not null default 'menunggu' check (status in ('menunggu', 'diterima', 'ditolak')),
  hasil_validasi text not null default 'lolos' check (hasil_validasi in ('lolos', 'abu-abu', 'ditolak')),
  skor_kemiripan numeric not null default 0,
  produk_mirip_id uuid references public.products(id) on delete set null,
  catatan_admin text,
  reviewed_by uuid references public.admin_users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.order_counters (
  tanggal date primary key,
  urut int not null default 0
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  token_status text not null,
  nama_pembeli text not null,
  no_hp text not null,
  alamat text not null,
  patokan text,
  link_peta text,
  catatan text,
  zona_id uuid references public.shipping_zones(id) on delete set null,
  metode_antar text not null default 'antar' check (metode_antar in ('antar', 'ambil')),
  jam_antar text,
  admin_shift_id uuid references public.admin_shifts(id) on delete set null,
  subtotal numeric not null default 0,
  ongkir numeric not null default 0,
  kode_unik int not null default 0,
  total numeric not null default 0,
  status_pembayaran text not null default 'menunggu' check (status_pembayaran in ('menunggu', 'dibayar', 'kedaluwarsa', 'batal')),
  status_pesanan text not null default 'baru' check (status_pesanan in ('baru', 'diproses', 'dikirim', 'selesai', 'batal')),
  expires_at timestamptz not null,
  paid_at timestamptz,
  dikonfirmasi_oleh uuid references public.admin_users(id) on delete set null,
  bukti_url text,
  catatan_admin text,
  created_at timestamptz not null default now()
);

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status_pembayaran, status_pesanan);
create index orders_phone_idx on public.orders (no_hp);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  partner_id uuid references public.partners(id) on delete set null,
  nama_snapshot text not null,
  harga_snapshot numeric not null,
  harga_mitra_snapshot numeric not null,
  qty int not null check (qty > 0)
);

create index order_items_order_idx on public.order_items (order_id);
create index order_items_partner_idx on public.order_items (partner_id);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status_lama text,
  status_baru text not null,
  diubah_oleh uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.partner_payouts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  periode text not null,
  total_penjualan numeric not null default 0,
  komisi numeric not null default 0,
  jumlah_dibayar numeric not null default 0,
  status text not null default 'draft' check (status in ('draft', 'ditransfer')),
  bukti_transfer text,
  created_at timestamptz not null default now(),
  unique (partner_id, periode)
);

-- ---------------------------------------------------------------------------
-- Admin helper
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from admin_users where id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Settings helper
-- ---------------------------------------------------------------------------

create or replace function public.setting_value(p_key text, p_default text default '')
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select value from settings where key = p_key), p_default);
$$;

-- ---------------------------------------------------------------------------
-- Order code generator
-- ---------------------------------------------------------------------------

create or replace function public.next_order_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  tgl date := (now() at time zone 'Asia/Jakarta')::date;
  urut int;
begin
  insert into order_counters (tanggal, urut) values (tgl, 1)
  on conflict (tanggal) do update set urut = order_counters.urut + 1
  returning urut into urut;
  return 'ORD-' || to_char(tgl, 'YYYYMMDD') || '-' || lpad(urut::text, 3, '0');
end;
$$;

-- ---------------------------------------------------------------------------
-- Create order: validates stock, computes totals on the server, saves items.
-- ---------------------------------------------------------------------------

create or replace function public.create_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item record;
  v_product products%rowtype;
  v_qty int;
  v_subtotal numeric := 0;
  v_ongkir numeric := 0;
  v_zona shipping_zones%rowtype;
  v_porsi int := 0;
  v_minimal int := coalesce(nullif(setting_value('minimal_porsi', '3'), '')::int, 3);
  v_gratis numeric := coalesce(nullif(setting_value('gratis_ongkir_min', '10'), '')::numeric, 10);
  v_batas int := coalesce(nullif(setting_value('batas_bayar_menit', '180'), '')::int, 180);
  v_kode_unik int := floor(random() * 900 + 100)::int;
  v_kode text;
  v_token text := encode(gen_random_bytes(12), 'hex');
  v_order_id uuid;
  v_shift_id uuid;
  v_metode text := coalesce(payload->>'metode_antar', 'antar');
  v_zona_id uuid := nullif(payload->>'zona_id', '')::uuid;
  v_nama text := trim(coalesce(payload->>'nama', ''));
  v_hp text := trim(coalesce(payload->>'no_hp', ''));
  v_alamat text := trim(coalesce(payload->>'alamat', ''));
  v_unpaid int;
begin
  if v_nama = '' or v_hp = '' then
    raise exception 'Nama dan nomor HP wajib diisi.';
  end if;
  if length(v_nama) > 100 or length(v_hp) > 20 or length(v_alamat) > 500 then
    raise exception 'Data pemesan terlalu panjang.';
  end if;
  if length(coalesce(payload->>'patokan', '')) > 200
     or length(coalesce(payload->>'catatan', '')) > 500
     or length(coalesce(payload->>'link_peta', '')) > 500 then
    raise exception 'Data pesanan terlalu panjang.';
  end if;
  if v_metode not in ('antar', 'ambil') then
    raise exception 'Metode pengantaran tidak valid.';
  end if;
  if v_metode = 'antar' and v_alamat = '' then
    raise exception 'Alamat wajib diisi untuk pengiriman.';
  end if;
  if jsonb_array_length(coalesce(payload->'items', '[]'::jsonb)) = 0 then
    raise exception 'Keranjang kosong.';
  end if;

  select count(*) into v_unpaid
  from orders
  where no_hp = v_hp
    and status_pembayaran = 'menunggu'
    and created_at > now() - interval '3 hours';
  if v_unpaid >= 3 then
    raise exception 'Terlalu banyak pesanan belum dibayar untuk nomor ini. Selesaikan dulu pesanan sebelumnya.';
  end if;

  for v_item in
    select * from jsonb_to_recordset(payload->'items') as x(product_id uuid, qty int)
  loop
    v_qty := coalesce(v_item.qty, 0);
    if v_qty <= 0 then
      raise exception 'Jumlah pesanan tidak valid.';
    end if;
    select * into v_product from products where id = v_item.product_id for update;
    if not found then
      raise exception 'Produk tidak ditemukan.';
    end if;
    if v_product.status <> 'aktif' or not v_product.tersedia_hari_ini then
      raise exception 'Produk % sedang tidak tersedia.', v_product.nama;
    end if;
    if v_product.stok_harian < v_qty then
      raise exception 'Stok % tidak cukup.', v_product.nama;
    end if;
    v_subtotal := v_subtotal + v_product.harga_jual * v_qty;
    v_porsi := v_porsi + v_qty;
  end loop;

  if v_metode = 'antar' then
    if v_porsi < v_minimal then
      raise exception 'Minimal pemesanan % porsi untuk pengiriman.', v_minimal;
    end if;
    select * into v_zona from shipping_zones where id = v_zona_id;
    if not found then
      raise exception 'Pilih zona pengiriman.';
    end if;
    v_ongkir := case when v_subtotal >= v_gratis then 0 else v_zona.tarif end;
  end if;

  select id into v_shift_id
  from admin_shifts
  where aktif
  order by
    case
      when (now() at time zone 'Asia/Jakarta')::time between jam_mulai and jam_selesai then 0
      else 1
    end,
    jam_mulai
  limit 1;

  v_kode := next_order_code();

  insert into orders (
    kode, token_status, nama_pembeli, no_hp, alamat, patokan, link_peta, catatan,
    zona_id, metode_antar, jam_antar, admin_shift_id, subtotal, ongkir, kode_unik,
    total, status_pembayaran, status_pesanan, expires_at
  ) values (
    v_kode, v_token, v_nama, v_hp, v_alamat,
    nullif(payload->>'patokan', ''), nullif(payload->>'link_peta', ''),
    nullif(payload->>'catatan', ''), v_zona_id, v_metode,
    nullif(payload->>'jam_antar', ''), v_shift_id, v_subtotal, v_ongkir,
    v_kode_unik, v_subtotal + v_ongkir + v_kode_unik, 'menunggu', 'baru',
    now() + make_interval(mins => v_batas)
  )
  returning id into v_order_id;

  for v_item in
    select * from jsonb_to_recordset(payload->'items') as x(product_id uuid, qty int)
  loop
    select * into v_product from products where id = v_item.product_id;
    insert into order_items (
      order_id, product_id, partner_id, nama_snapshot, harga_snapshot,
      harga_mitra_snapshot, qty
    ) values (
      v_order_id, v_product.id, v_product.partner_id, v_product.nama,
      v_product.harga_jual, v_product.harga_mitra, v_item.qty
    );
    update products
    set stok_harian = stok_harian - v_item.qty
    where id = v_product.id;
  end loop;

  insert into order_status_history (order_id, status_lama, status_baru)
  values (v_order_id, null, 'baru');

  return jsonb_build_object('kode', v_kode, 'token', v_token);
end;
$$;

-- ---------------------------------------------------------------------------
-- Read one order by code and secret token (used by the status page).
-- ---------------------------------------------------------------------------

create or replace function public.get_order_status(p_kode text, p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_order orders%rowtype;
  v_items jsonb;
  v_wa text;
begin
  select * into v_order
  from orders
  where kode = p_kode and token_status = p_token;
  if not found then
    return null;
  end if;
  select coalesce(jsonb_agg(to_jsonb(oi) order by oi.nama_snapshot), '[]'::jsonb)
  into v_items
  from order_items oi
  where oi.order_id = v_order.id;
  select no_wa into v_wa from admin_shifts where id = v_order.admin_shift_id;
  return jsonb_build_object(
    'order', to_jsonb(v_order),
    'items', v_items,
    'shift_wa', v_wa
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Payment confirmation, kept in one function so Xendit can call it later.
-- ---------------------------------------------------------------------------

create or replace function public.mark_order_paid(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
begin
  if not is_admin() then
    raise exception 'Tidak berwenang.';
  end if;
  select status_pembayaran into v_status
  from orders where id = p_order_id for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_status = 'dibayar' then
    return;
  end if;
  if v_status <> 'menunggu' then
    raise exception 'Pesanan tidak menunggu pembayaran.';
  end if;
  update orders
  set status_pembayaran = 'dibayar', paid_at = now(), dikonfirmasi_oleh = auth.uid()
  where id = p_order_id;
  insert into order_status_history (order_id, status_lama, status_baru, diubah_oleh)
  values (p_order_id, 'menunggu', 'dibayar', auth.uid());
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin status changes with history.
-- ---------------------------------------------------------------------------

create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lama text;
begin
  if not is_admin() then
    raise exception 'Tidak berwenang.';
  end if;
  if p_status not in ('baru', 'diproses', 'dikirim', 'selesai', 'batal') then
    raise exception 'Status tidak valid.';
  end if;
  select status_pesanan into v_lama from orders where id = p_order_id for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  update orders set status_pesanan = p_status where id = p_order_id;
  insert into order_status_history (order_id, status_lama, status_baru, diubah_oleh)
  values (p_order_id, v_lama, p_status, auth.uid());
end;
$$;

-- ---------------------------------------------------------------------------
-- Cancel an order and return its stock.
-- ---------------------------------------------------------------------------

create or replace function public.cancel_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order orders%rowtype;
begin
  if not is_admin() then
    raise exception 'Tidak berwenang.';
  end if;
  select * into v_order from orders where id = p_order_id for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_order.status_pembayaran in ('kedaluwarsa', 'batal') then
    raise exception 'Pesanan sudah ditutup.';
  end if;
  update products p
  set stok_harian = p.stok_harian + agg.qty
  from (
    select product_id, sum(qty) as qty
    from order_items
    where order_id = p_order_id and product_id is not null
    group by product_id
  ) agg
  where p.id = agg.product_id;
  update orders
  set status_pembayaran = 'batal', status_pesanan = 'batal'
  where id = p_order_id;
  insert into order_status_history (order_id, status_lama, status_baru, diubah_oleh)
  values (p_order_id, v_order.status_pesanan, 'batal', auth.uid());
end;
$$;

-- ---------------------------------------------------------------------------
-- Expire unpaid orders and return stock. Called by cron.
-- ---------------------------------------------------------------------------

create or replace function public.expire_orders()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row record;
  v_count int := 0;
begin
  for v_row in
    select id from orders
    where status_pembayaran = 'menunggu' and expires_at < now()
    for update
  loop
    update products p
    set stok_harian = p.stok_harian + agg.qty
    from (
      select product_id, sum(qty) as qty
      from order_items
      where order_id = v_row.id and product_id is not null
      group by product_id
    ) agg
    where p.id = agg.product_id;
    update orders
    set status_pembayaran = 'kedaluwarsa', status_pesanan = 'batal'
    where id = v_row.id;
    insert into order_status_history (order_id, status_lama, status_baru)
    values (v_row.id, 'menunggu', 'kedaluwarsa');
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Reset daily stock. Called by cron every morning.
-- ---------------------------------------------------------------------------

create or replace function public.reset_daily_stock()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  update products
  set stok_harian = stok_default,
      tersedia_hari_ini = (stok_default > 0)
  where status = 'aktif';
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Similarity validation for partner submissions and admin product input.
-- ---------------------------------------------------------------------------

create or replace function public.validate_product_submission(
  p_nama text,
  p_jenis text,
  p_kategori uuid
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with kandidat as (
    select
      p.id,
      p.nama,
      round((
        greatest(
          similarity(normalize_text(p_nama), p.nama_normalisasi),
          similarity(normalize_text(p_jenis), p.jenis_normalisasi)
        ) * case
          when p_kategori is not null and p.category_id is distinct from p_kategori then 0.8
          else 1
        end
      )::numeric, 2) as skor,
      (normalize_text(p_jenis) <> '' and normalize_text(p_jenis) = p.jenis_normalisasi) as jenis_sama
    from products p
    where p.status <> 'arsip'
  ),
  terbaik as (
    select * from kandidat where skor > 0 order by skor desc, nama asc limit 1
  )
  select case
    when not exists (select 1 from terbaik) then
      jsonb_build_object('hasil', 'lolos', 'skor', 0, 'produk_mirip_id', null, 'produk_mirip_nama', null)
    else
      (select jsonb_build_object(
        'hasil', case
          when jenis_sama or skor >= 0.7 then 'ditolak'
          when skor >= 0.4 then 'abu-abu'
          else 'lolos'
        end,
        'skor', skor,
        'produk_mirip_id', id,
        'produk_mirip_nama', nama
      ) from terbaik)
  end;
$$;

-- ---------------------------------------------------------------------------
-- Partner submission: validates and stores in one call.
-- ---------------------------------------------------------------------------

create or replace function public.submit_partner_submission(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_val jsonb;
  v_id uuid;
begin
  if trim(coalesce(payload->>'nama_mitra', '')) = ''
     or trim(coalesce(payload->>'no_wa', '')) = ''
     or trim(coalesce(payload->>'nama_produk', '')) = ''
     or trim(coalesce(payload->>'jenis_produk', '')) = '' then
    raise exception 'Data pengajuan belum lengkap.';
  end if;

  if length(payload->>'nama_mitra') > 150
     or length(payload->>'no_wa') > 20
     or length(coalesce(payload->>'alamat', '')) > 300
     or length(payload->>'nama_produk') > 150
     or length(payload->>'jenis_produk') > 100
     or length(coalesce(payload->>'deskripsi', '')) > 1000
     or length(coalesce(payload->>'komposisi', '')) > 1000 then
    raise exception 'Data pengajuan terlalu panjang.';
  end if;

  if (select count(*) from partner_submissions
      where no_wa = payload->>'no_wa'
        and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Terlalu banyak pengajuan dari nomor ini. Coba lagi nanti.';
  end if;

  v_val := validate_product_submission(
    payload->>'nama_produk',
    payload->>'jenis_produk',
    nullif(payload->>'category_id', '')::uuid
  );

  insert into partner_submissions (
    nama_mitra, no_wa, email, alamat, nama_produk, jenis_produk, category_id,
    deskripsi, komposisi, harga, jumlah_awal, foto_url, status,
    hasil_validasi, skor_kemiripan, produk_mirip_id
  ) values (
    payload->>'nama_mitra', payload->>'no_wa', nullif(payload->>'email', ''),
    nullif(payload->>'alamat', ''), payload->>'nama_produk',
    payload->>'jenis_produk', nullif(payload->>'category_id', '')::uuid,
    nullif(payload->>'deskripsi', ''), nullif(payload->>'komposisi', ''),
    coalesce((payload->>'harga')::numeric, 0),
    coalesce((payload->>'jumlah_awal')::int, 0),
    nullif(payload->>'foto_url', ''), 'menunggu',
    v_val->>'hasil', (v_val->>'skor')::numeric,
    nullif(v_val->>'produk_mirip_id', '')::uuid
  )
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'validasi', v_val);
end;
$$;

-- ---------------------------------------------------------------------------
-- Accept a submission: creates the partner if new, then a draft product.
-- ---------------------------------------------------------------------------

create or replace function public.accept_submission(p_submission_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  s partner_submissions%rowtype;
  v_partner uuid;
  v_product uuid;
  v_slug text;
begin
  if not is_admin() then
    raise exception 'Tidak berwenang.';
  end if;
  select * into s from partner_submissions where id = p_submission_id for update;
  if not found then
    raise exception 'Pengajuan tidak ditemukan.';
  end if;
  if s.status <> 'menunggu' then
    raise exception 'Pengajuan sudah diproses.';
  end if;

  select id into v_partner from partners where no_wa = s.no_wa limit 1;
  if v_partner is null then
    insert into partners (nama, no_wa, email, alamat)
    values (s.nama_mitra, s.no_wa, s.email, s.alamat)
    returning id into v_partner;
  end if;

  v_slug := regexp_replace(lower(s.nama_produk), '[^a-z0-9]+', '-', 'g')
    || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

  insert into products (
    partner_id, category_id, nama, nama_normalisasi, jenis_produk,
    jenis_normalisasi, slug, deskripsi, harga_mitra, stok_default,
    stok_harian, tersedia_hari_ini, foto_url, status
  ) values (
    v_partner, s.category_id, s.nama_produk, normalize_text(s.nama_produk),
    s.jenis_produk, normalize_text(s.jenis_produk), v_slug, s.deskripsi,
    s.harga, s.jumlah_awal, s.jumlah_awal, false, s.foto_url, 'aktif'
  )
  returning id into v_product;

  update partner_submissions
  set status = 'diterima', reviewed_by = auth.uid(), reviewed_at = now()
  where id = s.id;

  return v_product;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.partners enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.admin_shifts enable row level security;
alter table public.admin_users enable row level security;
alter table public.settings enable row level security;
alter table public.partner_submissions enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.partner_payouts enable row level security;
alter table public.order_counters enable row level security;

-- Public catalog view: safe columns only, no partner cost. Owned by the
-- migration role, so it can read the base tables and join partner names.
create or replace view public.public_catalog
with (security_invoker = false)
as
select
  p.id,
  p.category_id,
  p.nama,
  p.slug,
  p.jenis_produk,
  p.deskripsi,
  p.harga_jual,
  p.stok_harian,
  p.tersedia_hari_ini,
  p.foto_url,
  p.status,
  p.created_at,
  c.nama as category_nama,
  c.slug as category_slug,
  pt.nama as partner_nama
from public.products p
left join public.categories c on c.id = p.category_id
left join public.partners pt on pt.id = p.partner_id
where p.status <> 'arsip';

revoke all on public.public_catalog from anon, authenticated;
grant select on public.public_catalog to anon, authenticated;

create policy "public read categories" on public.categories for select using (true);
create policy "admin manages categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- Products are admin-only at the table level. The public reads the safe view
-- below, which never exposes partner cost (harga_mitra).
create policy "admin manages products" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads zones" on public.shipping_zones for select using (true);
create policy "admin manages zones" on public.shipping_zones for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads active shifts" on public.admin_shifts for select using (aktif);
create policy "admin manages shifts" on public.admin_shifts for all using (public.is_admin()) with check (public.is_admin());

create policy "admin reads own account" on public.admin_users for select using (auth.uid() = id);

create policy "public reads settings" on public.settings for select using (true);
create policy "admin manages settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

create policy "admin manages partners" on public.partners for all using (public.is_admin()) with check (public.is_admin());

create policy "admin reads submissions" on public.partner_submissions for select using (public.is_admin());
create policy "admin updates submissions" on public.partner_submissions for update using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes submissions" on public.partner_submissions for delete using (public.is_admin());

create policy "admin manages orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manages order items" on public.order_items for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manages order history" on public.order_status_history for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manages payouts" on public.partner_payouts for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Function permissions
-- ---------------------------------------------------------------------------

revoke execute on function public.next_order_code() from public;
revoke execute on function public.expire_orders() from public;
revoke execute on function public.reset_daily_stock() from public;
revoke execute on function public.cancel_order(uuid) from public;
revoke execute on function public.mark_order_paid(uuid) from public;
revoke execute on function public.set_order_status(uuid, text) from public;
revoke execute on function public.accept_submission(uuid) from public;
revoke execute on function public.create_order(jsonb) from public;
revoke execute on function public.get_order_status(text, text) from public;
revoke execute on function public.submit_partner_submission(jsonb) from public;

grant execute on function public.create_order(jsonb) to anon, authenticated;
grant execute on function public.get_order_status(text, text) to anon, authenticated;
grant execute on function public.submit_partner_submission(jsonb) to anon, authenticated;
grant execute on function public.mark_order_paid(uuid) to authenticated;
grant execute on function public.set_order_status(uuid, text) to authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
grant execute on function public.accept_submission(uuid) to authenticated;
grant execute on function public.expire_orders() to service_role;
grant execute on function public.reset_daily_stock() to service_role;

-- ---------------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('produk', 'produk', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('qris', 'qris', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('pengajuan', 'pengajuan', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('bukti', 'bukti', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "public reads product files" on storage.objects
  for select using (bucket_id in ('produk', 'qris'));
create policy "admin writes product files" on storage.objects
  for insert with check (bucket_id in ('produk', 'qris') and public.is_admin());
create policy "admin updates product files" on storage.objects
  for update using (bucket_id in ('produk', 'qris') and public.is_admin());
create policy "admin deletes product files" on storage.objects
  for delete using (bucket_id in ('produk', 'qris') and public.is_admin());

create policy "admin reads private files" on storage.objects
  for select using (bucket_id in ('pengajuan', 'bukti') and public.is_admin());
create policy "admin writes private files" on storage.objects
  for insert with check (bucket_id in ('pengajuan', 'bukti') and public.is_admin());
