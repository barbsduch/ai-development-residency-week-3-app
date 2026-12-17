-- Run after the sample calendar and night_plans migrations. Everything rolls back.
begin;
select set_config('request.jwt.claim.sub',
  (select id::text from auth.users where raw_app_meta_data->>'is_demo'='true' order by id limit 1),true);
set local role authenticated;
do $$
declare
  night uuid;
  plan text;
begin
  select id into strict night from public.nights
    where status='cancelled' and is_demo and published and ends_at>now() limit 1;
  if auth.uid() is null or night is null then raise exception 'Run with seeded demo data'; end if;
  foreach plan in array array['saved','going'] loop
    begin
      insert into public.night_plans(user_id,night_id,kind) values (auth.uid(),night,plan);
      raise exception 'Cancelled event allowed %',plan;
    exception when insufficient_privilege then null;
    end;
  end loop;
end $$;
select 'Both actions blocked' as result;
rollback;
