-- Dance Tonight · set ONE password for all demo accounts
-- Barbara runs this herself in Supabase: SQL Editor → paste → replace CHOOSE-A-PASSWORD → Run.
-- Use a new password that you don't use anywhere else (8+ characters). Don't save the edited copy in git.

update auth.users
set encrypted_password = extensions.crypt('CHOOSE-A-PASSWORD', extensions.gen_salt('bf'))
where coalesce((raw_app_meta_data ->> 'is_demo')::boolean, false);
