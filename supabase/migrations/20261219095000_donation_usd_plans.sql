-- Existing COP subscriptions retain their fixed amount; only new USD plans vary.
alter table public.donation_subscriptions
  add column amount_usd integer check (amount_usd in (3, 5, 10, 20, 70)),
  add constraint donation_usd_monthly check (amount_usd is null or frequency = 'monthly');

notify pgrst, 'reload schema';
