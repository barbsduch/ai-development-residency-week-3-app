-- Dance Tonight · slice 1 · rule tests (run 9 Dec 2026 on project dance-tonight: 17/17 PASS)
-- Safe on the live project: the block ends by raising an error ON PURPOSE, so every change is cancelled.
-- The results come back as that error message. Afterwards, auth.users and the 3 tables should still be empty
-- (or unchanged). Uses 2 fake accounts on example.com: A = dancer, B = organiser.
do $$
declare
  a uuid := '00000000-0000-4000-a000-00000000000a';  -- fake dancer
  b uuid := '00000000-0000-4000-a000-00000000000b';  -- fake organiser
  inst uuid := '00000000-0000-0000-0000-000000000000';
  r text[] := '{}';
  n int; m int;
begin
  -- T1 sign-up without account_type
  begin
    insert into auth.users (instance_id,id,aud,role,email,raw_user_meta_data)
    values (inst, gen_random_uuid(),'authenticated','authenticated','t1@example.com','{"confirmed_18_plus":true,"privacy_version":"2026-12-v1"}');
    r := r || 'FAIL T1 sign-up without account type was accepted'::text;
  exception when others then r := r || ('PASS T1 no account type refused: '||sqlerrm); end;

  -- T2 sign-up without 18+
  begin
    insert into auth.users (instance_id,id,aud,role,email,raw_user_meta_data)
    values (inst, gen_random_uuid(),'authenticated','authenticated','t2@example.com','{"account_type":"dancer","privacy_version":"2026-12-v1"}');
    r := r || 'FAIL T2 sign-up without 18+ was accepted'::text;
  exception when others then r := r || ('PASS T2 no 18+ refused: '||sqlerrm); end;

  -- T3 sign-up without privacy version
  begin
    insert into auth.users (instance_id,id,aud,role,email,raw_user_meta_data)
    values (inst, gen_random_uuid(),'authenticated','authenticated','t3@example.com','{"account_type":"dancer","confirmed_18_plus":true}');
    r := r || 'FAIL T3 sign-up without privacy version was accepted'::text;
  exception when others then r := r || ('PASS T3 no privacy version refused: '||sqlerrm); end;

  -- Good sign-ups: A dancer, B organiser
  insert into auth.users (instance_id,id,aud,role,email,raw_user_meta_data) values
    (inst, a,'authenticated','authenticated','dancer-a@example.com','{"account_type":"dancer","confirmed_18_plus":true,"privacy_version":"2026-12-v1"}'),
    (inst, b,'authenticated','authenticated','organiser-b@example.com','{"account_type":"organiser","confirmed_18_plus":true,"privacy_version":"2026-12-v1"}');

  -- T4 dancer gets profile + dancer row only
  select count(*) into n from public.dancer_preferences where user_id=a;
  select count(*) into m from public.organiser_profiles where user_id=a;
  r := r || (case when n=1 and m=0 and exists(select 1 from public.profiles where id=a and account_type='dancer' and onboarding_status='not_started')
               then 'PASS' else 'FAIL' end || format(' T4 dancer: profile + %s dancer row, %s organiser rows', n, m));

  -- T5 organiser gets profile + organiser row only
  select count(*) into n from public.organiser_profiles where user_id=b;
  select count(*) into m from public.dancer_preferences where user_id=b;
  r := r || (case when n=1 and m=0 and exists(select 1 from public.profiles where id=b and account_type='organiser')
               then 'PASS' else 'FAIL' end || format(' T5 organiser: profile + %s organiser row, %s dancer rows', n, m));

  -- T6 organiser B can't mark done while name/roles/city empty
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
    set local role authenticated;
    update public.profiles set onboarding_status='done' where id=b;
    reset role;
    r := r || 'FAIL T6 organiser marked done with empty fields'::text;
  exception when others then r := r || ('PASS T6 organiser done blocked: '||sqlerrm); end;

  -- T7 organiser B can't skip
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
    set local role authenticated;
    update public.profiles set onboarding_status='skipped' where id=b;
    reset role;
    r := r || 'FAIL T7 organiser could skip'::text;
  exception when others then r := r || ('PASS T7 organiser skip blocked: '||sqlerrm); end;

  -- T8 organiser B fills name, role, city, then marks done (should work)
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
    set local role authenticated;
    update public.organiser_profiles set public_name='Test Salsa Night', roles='{host}', city='glasgow' where user_id=b;
    update public.profiles set onboarding_status='done', onboarding_step=4 where id=b;
    reset role;
    r := r || 'PASS T8 organiser done after filling name, role, city'::text;
  exception when others then reset role; r := r || ('FAIL T8 organiser could not finish: '||sqlerrm); end;

  -- T9 after done, organiser B can't empty city
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
    set local role authenticated;
    update public.organiser_profiles set city=null where user_id=b;
    reset role;
    r := r || 'FAIL T9 organiser emptied city after done'::text;
  exception when others then r := r || ('PASS T9 emptying required field blocked: '||sqlerrm); end;

  -- T10 dancer A can skip onboarding (allowed for dancers)
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    set local role authenticated;
    update public.profiles set onboarding_status='skipped' where id=a;
    reset role;
    r := r || 'PASS T10 dancer can skip'::text;
  exception when others then reset role; r := r || ('FAIL T10 dancer could not skip: '||sqlerrm); end;

  -- T11 as dancer A: can't see B's rows
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    set local role authenticated;
    select count(*) into n from public.profiles;            -- should be 1 (own)
    select count(*) into m from public.organiser_profiles;  -- should be 0
    reset role;
    r := r || (case when n=1 and m=0 then 'PASS' else 'FAIL' end || format(' T11 A sees %s profile(s), %s organiser rows', n, m));
  exception when others then reset role; r := r || ('FAIL T11 error: '||sqlerrm); end;

  -- T12 as dancer A: update B's profile changes 0 rows
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    set local role authenticated;
    update public.profiles set onboarding_step=1 where id=b;
    get diagnostics n = row_count;
    reset role;
    r := r || (case when n=0 then 'PASS' else 'FAIL' end || format(' T12 A changing B''s profile: %s rows changed', n));
  exception when others then reset role; r := r || ('PASS T12 A changing B blocked: '||sqlerrm); end;

  -- T13 as dancer A: can't change own account_type
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    set local role authenticated;
    update public.profiles set account_type='organiser' where id=a;
    reset role;
    r := r || 'FAIL T13 account type was changed'::text;
  exception when others then r := r || ('PASS T13 account type locked: '||sqlerrm); end;

  -- T14 as dancer A: can't add an organiser row for themself
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    set local role authenticated;
    insert into public.organiser_profiles (user_id) values (a);
    reset role;
    r := r || 'FAIL T14 dancer added organiser row'::text;
  exception when others then r := r || ('PASS T14 adding rows blocked: '||sqlerrm); end;

  -- T15/T16 logged-out visitor (anon) can't read profiles or delete accounts
  begin
    perform set_config('request.jwt.claims', json_build_object('role','anon')::text, true);
    set local role anon;
    select count(*) into n from public.profiles;
    reset role;
    r := r || format('FAIL T15 anon can read profiles (%s)', n);
  exception when others then r := r || ('PASS T15 anon read blocked: '||sqlerrm); end;
  begin
    perform set_config('request.jwt.claims', json_build_object('role','anon')::text, true);
    set local role anon;
    perform public.delete_my_account();
    reset role;
    r := r || 'FAIL T16 anon could call delete_my_account'::text;
  exception when others then r := r || ('PASS T16 anon delete blocked: '||sqlerrm); end;

  -- T17 dancer A deletes own account: all A's rows gone, B untouched
  begin
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    set local role authenticated;
    perform public.delete_my_account();
    reset role;
    select (select count(*) from auth.users where id=a) + (select count(*) from public.profiles where id=a)
         + (select count(*) from public.dancer_preferences where user_id=a) into n;
    select (select count(*) from auth.users where id=b) + (select count(*) from public.profiles where id=b)
         + (select count(*) from public.organiser_profiles where user_id=b) into m;
    r := r || (case when n=0 and m=3 then 'PASS' else 'FAIL' end || format(' T17 after A deletes: %s A rows left, %s B rows left (expect 0 and 3)', n, m));
  exception when others then reset role; r := r || ('FAIL T17 delete error: '||sqlerrm); end;

  -- Cancel everything on purpose and show the results
  raise exception E'TEST RESULTS (all changes cancelled)\n%', array_to_string(r, E'\n');
end;
$$;
