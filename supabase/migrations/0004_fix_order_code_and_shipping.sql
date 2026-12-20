-- Fixes:
-- 1. next_order_code: the variable "urut" was ambiguous with the column name.
-- 2. create_order: free shipping is decided by portion count, not rupiah.

create or replace function public.next_order_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  tgl date := (now() at time zone 'Asia/Jakarta')::date;
  v_urut int;
begin
  insert into order_counters (tanggal, urut) values (tgl, 1)
  on conflict (tanggal) do update set urut = order_counters.urut + 1
  returning order_counters.urut into v_urut;
  return 'ORD-' || to_char(tgl, 'YYYYMMDD') || '-' || lpad(v_urut::text, 3, '0');
end;
$$;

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
  v_token text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 24);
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
    v_ongkir := case when v_porsi >= v_gratis then 0 else v_zona.tarif end;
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
