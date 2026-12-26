-- Create public Storage bucket for Admin-uploaded course videos (up to 50 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-videos',
  'course-videos',
  true,
  52428800,
  array['video/mp4', 'video/webm', 'video/ogg']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read so authenticated students & video tags stream smoothly
create policy "course_videos_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'course-videos');

-- Admin-only upload, replace (upsert requires SELECT + INSERT + UPDATE), and delete
create policy "course_videos_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'course-videos' and (select private.is_admin()));

create policy "course_videos_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'course-videos' and (select private.is_admin()))
  with check (bucket_id = 'course-videos' and (select private.is_admin()));

create policy "course_videos_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'course-videos' and (select private.is_admin()));
