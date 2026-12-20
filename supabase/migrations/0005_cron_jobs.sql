-- Scheduled jobs run inside Supabase with pg_cron, so the site can be hosted
-- on Vercel Hobby (which only allows a cron once per day).
-- If pg_cron is not enabled yet, turn it on in Database > Extensions first.

create extension if not exists pg_cron with schema extensions;

do $$
begin
  perform cron.unschedule(jobid)
  from cron.job
  where jobname in ('lapau-expire-orders', 'lapau-reset-daily-stock');
exception when others then
  null;
end;
$$;

-- Every 15 minutes: expire unpaid orders and return their stock.
select cron.schedule(
  'lapau-expire-orders',
  '*/15 * * * *',
  $$select public.expire_orders();$$
);

-- 17:00 UTC is 00:00 Asia/Jakarta: reset today's stock from the defaults.
select cron.schedule(
  'lapau-reset-daily-stock',
  '0 17 * * *',
  $$select public.reset_daily_stock();$$
);
