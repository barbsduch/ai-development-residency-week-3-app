-- Dance Tonight · remove ALL demo data
-- Deletes demo accounts (app metadata is_demo = true). That also deletes their profiles,
-- preferences, organiser profiles and nights (on delete cascade). Then deletes any other
-- night marked is_demo. Real accounts and real nights are not touched.

delete from auth.users
where coalesce((raw_app_meta_data ->> 'is_demo')::boolean, false);

delete from public.nights
where is_demo;
