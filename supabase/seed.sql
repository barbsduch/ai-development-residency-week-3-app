-- Dance Tonight · slice 1 · FAKE test data, for a LOCAL database only
-- Runs with `supabase db reset` on your own computer. Never run it on the live project.
-- 4 fake accounts: 2 dancers, 2 organisers (PRD section 10: "2 test accounts per type").
-- All emails use example.com (a domain reserved for examples). The password is a fake test value.

-- Helper: make one fake confirmed account. The sign-up trigger then creates its profile rows.
create or replace function pg_temp.make_test_user(p_id uuid, p_email text, p_type text)
returns void
language plpgsql
as $$
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt('test-password-123', extensions.gen_salt('bf')), now(),
    '{"provider": "email", "providers": ["email"]}',
    jsonb_build_object('account_type', p_type, 'confirmed_18_plus', true, 'privacy_version', '2026-12-v1'),
    now(), now(), '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), p_id, p_id::text,
    jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
    'email', now(), now(), now()
  );
end;
$$;

select pg_temp.make_test_user('11111111-1111-1111-1111-111111111111', 'dancer.complete@example.com',   'dancer');
select pg_temp.make_test_user('22222222-2222-2222-2222-222222222222', 'dancer.skipped@example.com',    'dancer');
select pg_temp.make_test_user('33333333-3333-3333-3333-333333333333', 'organiser.complete@example.com','organiser');
select pg_temp.make_test_user('44444444-4444-4444-4444-444444444444', 'organiser.halfway@example.com', 'organiser');

-- Dancer 1: finished onboarding (dancer home shows the full summary, FR-10 criterion 1)
update public.dancer_preferences
   set styles = '{salsa,bachata}', level = 'improver', city = 'edinburgh'
 where user_id = '11111111-1111-1111-1111-111111111111';
update public.profiles
   set onboarding_status = 'done', onboarding_step = 3
 where id = '11111111-1111-1111-1111-111111111111';

-- Dancer 2: skipped everything (dancer home shows "Tell us what you dance", FR-10 criterion 2)
update public.profiles
   set onboarding_status = 'skipped', onboarding_step = 0
 where id = '22222222-2222-2222-2222-222222222222';

-- Organiser 1: finished onboarding, no link (organiser home shows "Not added" for link, FR-11 criterion 1)
update public.organiser_profiles
   set public_name = 'Test Salsa Social', roles = '{host,dj}', city = 'glasgow'
 where user_id = '33333333-3333-3333-3333-333333333333';
update public.profiles
   set onboarding_status = 'done', onboarding_step = 4
 where id = '33333333-3333-3333-3333-333333333333';

-- Organiser 2: stopped after step 2 (next log in returns to step 3, FR-9 criterion 4)
update public.organiser_profiles
   set public_name = 'Test Kizomba Night', roles = '{teacher}'
 where user_id = '44444444-4444-4444-4444-444444444444';
update public.profiles
   set onboarding_status = 'in_progress', onboarding_step = 2
 where id = '44444444-4444-4444-4444-444444444444';
