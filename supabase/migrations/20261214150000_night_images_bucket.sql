-- Dance Tonight · storage for organisers' night photos ("upload from device", Barbara's choice via the app session, 14 Dec 2026)
-- Public bucket: anyone can VIEW a photo by its public URL (the feed shows them to visitors).
-- Organisers can list only their own folder (needed to replace or remove files); nobody can list other people's files.
-- Only organisers can upload, change or delete, and only inside their own folder: {their user id}/file.jpg

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('night-images', 'night-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Organisers upload night images to own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'night-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.organiser_profiles o where o.user_id = (select auth.uid()))
  );

create policy "Organisers change own night images" on storage.objects
  for update to authenticated
  using (bucket_id = 'night-images' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'night-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Organisers delete own night images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'night-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Organisers see own night images" on storage.objects
  for select to authenticated
  using (bucket_id = 'night-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
