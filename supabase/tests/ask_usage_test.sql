-- Week 8 gate G7 / PenTest AI-08: the daily-limit counter can't be read or changed directly.
-- Run after 20261219120000_ask_usage.sql, with seeded demo accounts. Everything rolls back.
begin;
select set_config('request.jwt.claim.sub',
  (select id::text from auth.users where raw_app_meta_data->>'is_demo'='true' order by id limit 1),true);
set local role authenticated;
do $$
declare
  first_count integer;
  second_count integer;
  seen integer;
begin
  if auth.uid() is null then raise exception 'Run with seeded demo data'; end if;
  begin
    select count(*) into seen from public.ask_usage;
    raise exception 'ask_usage readable';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.ask_usage(user_id, day, count) values (auth.uid(), current_date, 0);
    raise exception 'ask_usage writable';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.ask_usage set count = 0;
    raise exception 'ask_usage resettable';
  exception when insufficient_privilege then null;
  end;
  first_count := public.ask_take();
  second_count := public.ask_take();
  if second_count <> first_count + 1 then raise exception 'ask_take did not count up'; end if;
end $$;
reset role;
set local role anon;
do $$
begin
  perform public.ask_take();
  raise exception 'Visitors can call ask_take';
exception when insufficient_privilege then null;
end $$;
select 'ask_usage locked; ask_take counts for signed-in users only' as result;
rollback;
