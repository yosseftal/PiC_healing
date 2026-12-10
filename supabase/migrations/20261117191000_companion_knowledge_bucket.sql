-- Approved Companion knowledge is private and readable only by server-side service-role retrieval.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('companion-knowledge', 'companion-knowledge', false, 10485760, array['application/json'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- No storage.objects policies are created for this bucket. Authenticated and anonymous clients have
-- no direct read or write access; the service role bypass is held only by the server function.

commit;
