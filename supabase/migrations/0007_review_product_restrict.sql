-- A product that has reviews cannot be hard-deleted, so "product_id is null"
-- always means a store review and never an orphaned product review.

alter table public.reviews
  drop constraint reviews_product_id_fkey;

alter table public.reviews
  add constraint reviews_product_id_fkey
  foreign key (product_id) references public.products(id) on delete restrict;
