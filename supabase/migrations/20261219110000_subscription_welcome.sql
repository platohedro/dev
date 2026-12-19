-- Only the enrollment order opts in; renewals and historical gifts remain NULL.
alter table public.donations add column welcome_state text
  check (welcome_state is null or (subscription_id is not null and welcome_state in ('pending','sending','sent','review')));
create unique index donations_one_welcome on public.donations(subscription_id) where welcome_state is not null;
