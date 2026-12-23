-- Open reviews are published immediately by default. The owner can switch on
-- moderation from Pengaturan (moderasi_ulasan = '1').

insert into public.settings (key, value) values ('moderasi_ulasan', '0')
on conflict (key) do nothing;

create or replace function public.submit_open_review(
  p_nama text,
  p_rating int,
  p_komentar text,
  p_product_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nama text := trim(coalesce(p_nama, ''));
  v_recent int;
  v_status text := case
    when setting_value('moderasi_ulasan', '0') = '1' then 'menunggu'
    else 'tampil'
  end;
begin
  if length(v_nama) < 2 or length(v_nama) > 50 then
    raise exception 'Nama harus 2 sampai 50 huruf.';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Pilih rating 1 sampai 5.';
  end if;
  if length(coalesce(p_komentar, '')) > 500 then
    raise exception 'Komentar maksimal 500 huruf.';
  end if;
  if p_product_id is not null and not exists (
    select 1 from products where id = p_product_id and status <> 'arsip'
  ) then
    raise exception 'Produk tidak ditemukan.';
  end if;

  select count(*) into v_recent
  from reviews
  where sumber = 'langsung' and created_at > now() - interval '1 hour';
  if v_recent >= 20 then
    raise exception 'Terlalu banyak ulasan masuk. Coba lagi nanti.';
  end if;

  select count(*) into v_recent
  from reviews
  where sumber = 'langsung'
    and lower(nama_tampil) = lower(v_nama)
    and created_at > now() - interval '1 hour';
  if v_recent >= 3 then
    raise exception 'Terlalu banyak ulasan dari nama ini. Coba lagi nanti.';
  end if;

  insert into reviews (
    order_id, product_id, partner_id, rating, komentar, nama_tampil, status, sumber
  ) values (
    null, p_product_id,
    (select partner_id from products where id = p_product_id),
    p_rating, nullif(trim(coalesce(p_komentar, '')), ''),
    v_nama, v_status, 'langsung'
  );

  return jsonb_build_object('ok', true, 'status', v_status);
end;
$$;
