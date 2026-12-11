-- Allow public site announcement popup (and marketing) to read studio updates.
-- Previously select was authenticated-only, so anonymous visitors got an empty feed.
create policy "Public read updates"
  on public.studio_updates for select
  to anon
  using (true);
