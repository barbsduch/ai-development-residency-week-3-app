-- Dance Tonight · tidy-up after slice 1 (security report warning)
-- Supabase's own helper (made by "Enable RLS on new tables automatically") runs only as an event trigger.
-- Nobody needs to call it through the API, so remove outside access. It keeps working as before.
-- Guarded: a fresh local database may not have this helper.
do $$
begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname = 'rls_auto_enable') then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
