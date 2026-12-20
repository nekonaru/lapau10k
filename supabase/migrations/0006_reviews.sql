-- Product and store reviews. Buyers with a paid order can review each item
-- once, plus the store once, using their order code and secret token.

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  partner_id uuid references public.partners(id) on delete set null,
  rating int not null check (rating between 1 and 5),
  komentar text check (char_length(komentar) <= 500),
  nama_tampil text not null default '',
  status text not null default 'tampil' check (status in ('tampil', 'disembunyikan')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz,
  moderated_by uuid references public.admin_users(id) on delete set null
);

-- One review per product per order, and one store review per order.
create unique index reviews_order_target_key
  on public.reviews (order_id, product_id) nulls not distinct;
create index reviews_product_idx on public.reviews (product_id) where status = 'tampil';
create index reviews_created_idx on public.reviews (created_at desc);

alter table public.reviews enable row level security;

create policy "admin manages reviews" on public.reviews
  for all using (public.is_admin()) with check (public.is_admin());

-- Public read through a safe view: no order id, no phone, no status details.
create or replace view public.public_reviews
with (security_invoker = false)
as
select r.id, r.product_id, r.rating, r.komentar, r.nama_tampil, r.created_at
from public.reviews r
where r.status = 'tampil';

revoke all on public.public_reviews from anon, authenticated;
grant select on public.public_reviews to anon, authenticated;

create or replace view public.product_ratings
with (security_invoker = false)
as
select
  product_id,
  round(avg(rating)::numeric, 2) as rata_rata,
  count(*)::int as jumlah
from public.reviews
where status = 'tampil' and product_id is not null
group by product_id;

create or replace view public.store_rating
with (security_invoker = false)
as
select
  round(coalesce(avg(rating), 0)::numeric, 2) as rata_rata,
  count(*)::int as jumlah
from public.reviews
where status = 'tampil' and product_id is null;

revoke all on public.product_ratings from anon, authenticated;
grant select on public.product_ratings to anon, authenticated;
revoke all on public.store_rating from anon, authenticated;
grant select on public.store_rating to anon, authenticated;

-- Submit one review. The order code plus token proves the purchase.
create or replace function public.submit_review(
  p_kode text,
  p_token text,
  p_product_id uuid,
  p_rating int,
  p_komentar text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order orders%rowtype;
  v_item order_items%rowtype;
  v_nama text;
begin
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Pilih rating 1 sampai 5.';
  end if;
  if length(coalesce(p_komentar, '')) > 500 then
    raise exception 'Komentar maksimal 500 huruf.';
  end if;

  select * into v_order
  from orders
  where kode = p_kode and token_status = p_token;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_order.status_pembayaran <> 'dibayar' then
    raise exception 'Ulasan hanya untuk pesanan yang sudah dibayar.';
  end if;

  v_nama := split_part(trim(v_order.nama_pembeli), ' ', 1);

  if p_product_id is null then
    if exists (
      select 1 from reviews
      where order_id = v_order.id and product_id is null
    ) then
      raise exception 'Ulasan toko untuk pesanan ini sudah ada.';
    end if;
    insert into reviews (order_id, product_id, partner_id, rating, komentar, nama_tampil)
    values (v_order.id, null, null, p_rating, nullif(trim(p_komentar), ''), v_nama);
  else
    select * into v_item
    from order_items
    where order_id = v_order.id and product_id = p_product_id
    limit 1;
    if not found then
      raise exception 'Produk ini tidak ada di pesanan.';
    end if;
    if exists (
      select 1 from reviews
      where order_id = v_order.id and product_id = p_product_id
    ) then
      raise exception 'Produk ini sudah diulas.';
    end if;
    insert into reviews (order_id, product_id, partner_id, rating, komentar, nama_tampil)
    values (v_order.id, p_product_id, v_item.partner_id, p_rating, nullif(trim(p_komentar), ''), v_nama);
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.submit_review(text, text, uuid, int, text) from public;
grant execute on function public.submit_review(text, text, uuid, int, text) to anon, authenticated;

-- Include existing reviews in the order status payload.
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
  v_ulasan jsonb;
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
  select coalesce(jsonb_agg(jsonb_build_object(
    'product_id', r.product_id,
    'rating', r.rating
  )), '[]'::jsonb)
  into v_ulasan
  from reviews r
  where r.order_id = v_order.id;
  select no_wa into v_wa from admin_shifts where id = v_order.admin_shift_id;
  return jsonb_build_object(
    'order', to_jsonb(v_order),
    'items', v_items,
    'ulasan', v_ulasan,
    'shift_wa', v_wa
  );
end;
$$;
