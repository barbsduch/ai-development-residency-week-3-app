-- Run against a seeded database. All changes are rolled back.
begin;
select set_config('request.jwt.claim.sub',
  (select id::text from auth.users where raw_app_meta_data->>'is_demo'='true' order by id limit 1),true) is not null;
set local role authenticated;
do $$
declare
  event uuid;
  initial integer;
begin
  select n.id into strict event from public.nights n where published and status='on' and ends_at>now()
    and not exists(select 1 from public.night_plans p where p.night_id=n.id) order by id limit 1;
  initial := public.attendance_total(event);
  insert into public.night_plans(user_id,night_id,kind)
    values (auth.uid(),event,'saved'),(auth.uid(),event,'going');
  if (select count(*) from public.night_plans where night_id=event) <> 2
    or public.attendance_total(event) <> initial+1 then raise exception 'Save and attend failed'; end if;
  delete from public.night_plans where night_id=event and kind='going' and user_id=auth.uid();
  if public.attendance_total(event) <> initial
    or not exists(select 1 from public.night_plans where night_id=event and kind='saved')
    then raise exception 'Removing attendance changed saved plans'; end if;
  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  if exists(select 1 from public.night_plans where night_id=event)
    then raise exception 'Plan visible to another account'; end if;
  if has_table_privilege('anon','public.night_plans','select') then raise exception 'Anonymous read grant'; end if;
end $$;
rollback;
