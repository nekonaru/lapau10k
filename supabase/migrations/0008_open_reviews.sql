-- Open reviews: visitors can review a product or the UMKM store without
-- placing an order. They wait for admin approval because there is no proof
-- of purchase. Order-based reviews keep their direct display.

alter table public.reviews alter column order_id drop not null;

alter table public.reviews
  add column sumber text not null default 'pesanan'
  check (sumber in ('pesanan', 'langsung'));

alter table public.reviews drop constraint reviews_status_check;
alter table public.reviews
  add constraint reviews_status_check
  check (status in ('menunggu', 'tampil', 'disembunyikan'));

drop index public.reviews_order_target_key;
create unique index reviews_order_target_key
  on public.reviews (order_id, product_id) nulls not distinct
  where order_id is not null;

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

  -- Simple flood limits; real spam control is the admin approval step.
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
    v_nama, 'menunggu', 'langsung'
  );

  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.submit_open_review(text, int, text, uuid) from public;
grant execute on function public.submit_open_review(text, int, text, uuid) to anon, authenticated;
