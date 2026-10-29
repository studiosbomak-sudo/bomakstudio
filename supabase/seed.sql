-- Live Bomak Studios content. Safe to re-run after clearing placeholders.

update public.site_settings
set
  studio_name = 'Bomak Studios',
  tagline = 'Where vision meets creativity.',
  about_blurb = 'Hello! I’m Doubra Jesutofunmi Eshofonie, a portrait photographer from Nigeria now based in Cambridge, East of England. With over 14 years behind the lens, I capture people and moments through portraits, events, products, weddings, fashion, and lifestyle.',
  email = 'bomakstudios@gmail.com',
  phone = '+44 07983 746876 · +234 0703 370 9418 · +234 0805 293 5192',
  address = 'Cambridge, Cambridgeshire, United Kingdom · Mon–Sat 9:00–18:00 · Sunday on request',
  instagram = 'https://www.instagram.com/bomakstudios',
  twitter = 'https://x.com/bomakstudios'
where id = 1;

delete from public.media_assets;
delete from public.orders;
delete from public.blog_posts;
delete from public.studio_updates;
delete from public.portfolio_projects;
delete from public.service_packages;

insert into public.service_packages (name, description, price_cents, currency, features, active, sort_order)
values
  (
    'Compact',
    'Per hour portraits and events — a focused session with clear deliverables.',
    25000,
    'gbp',
    array['1hr (up to 2 outfits)','8 professionally edited images','Proof images within 24hrs','7 working days delivery','Extra images at £20 each'],
    true,
    1
  ),
  (
    'Standard',
    'Per 1hr 30mins portraits and events — more outfits and more finished frames.',
    35000,
    'gbp',
    array['1hr 30mins (up to 3 outfits)','12 professionally edited images','Proof images within 24hrs','9 working days delivery','Extra images at £20 each'],
    true,
    2
  ),
  (
    'Extended',
    'Per 2 hours portraits and events — the fullest studio package on the board.',
    45000,
    'gbp',
    array['2hrs (up to 4 outfits)','16 professionally edited images','Proof images within 24hrs','11 working days delivery','Extra images at £20 each'],
    true,
    3
  ),
  (
    'Event Coverage',
    'Per hour event coverage only. Portrait sessions are booked separately.',
    10000,
    'gbp',
    array['Event coverage only (portrait session not included)','Transport and logistics charged separately','£130/hour after 10pm'],
    true,
    4
  );

insert into public.portfolio_projects (title, slug, cover_url, category, excerpt, body, published, featured, created_at)
values
  (
    'Portrait',
    'portrait',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-21.jpg',
    'Portrait',
    'Timeless portraits that hold presence, character, and quiet detail.',
    'Studio and location portrait sessions shaped around lighting, expression, and the story each subject brings.',
    true,
    true,
    '2024-11-01T10:00:00Z'
  ),
  (
    'Wedding',
    'wedding',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-7.jpg',
    'Wedding',
    'Wedding days told through gesture, light, and genuine emotion.',
    'From quiet preparation to the celebration floor, coverage that protects the mood of the day.',
    true,
    true,
    '2024-10-15T10:00:00Z'
  ),
  (
    'Pre Wedding',
    'pre-wedding',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-13.jpg',
    'Pre Wedding',
    'Engagement and pre-wedding frames made for connection.',
    'Relaxed sessions that document chemistry before the wedding day arrives.',
    true,
    true,
    '2024-10-01T10:00:00Z'
  ),
  (
    'Product',
    'product',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-3.jpg',
    'Product',
    'Product imagery with clarity, craft, and commercial polish.',
    'Still and lifestyle product work for brands that need images ready for campaign and catalogue.',
    true,
    true,
    '2024-09-20T10:00:00Z'
  ),
  (
    'Black & White',
    'black-and-white',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-1.jpg',
    'Black & White',
    'Monochrome studies of form, texture, and mood.',
    'A quieter register that strips colour so expression and geometry lead.',
    true,
    true,
    '2024-09-10T10:00:00Z'
  ),
  (
    'Graduation',
    'graduation',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-1.jpg',
    'Graduation',
    'Graduation portraits that mark the milestone with pride.',
    'Individual and group frames for the day you cross the stage.',
    true,
    false,
    '2024-08-20T10:00:00Z'
  ),
  (
    'Family',
    'family',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-1.jpg',
    'Family',
    'Family sessions built around warmth and real interaction.',
    'Natural family photographs that feel lived-in rather than posed.',
    true,
    false,
    '2024-08-10T10:00:00Z'
  ),
  (
    'Art',
    'art',
    'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-5.jpg',
    'Art',
    'Art-led frames where composition and atmosphere come first.',
    'Creative stills that sit between portraiture and fine-art photography.',
    true,
    false,
    '2024-07-20T10:00:00Z'
  );

insert into public.media_assets (project_id, type, url, alt, sort_order)
select p.id, 'image'::public.media_type, v.url, v.alt, v.sort_order
from public.portfolio_projects p
join (
  values
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-77.jpg', 'portrait', 1),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-36.jpg', 'portrait', 2),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-7.jpg', 'portrait', 3),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-19.jpg', 'portrait', 4),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-79.jpg', 'portrait', 5),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-32.jpg', 'portrait', 6),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-3.jpg', 'portrait', 7),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-15.jpg', 'portrait', 8),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-107.jpg', 'portrait', 9),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-98.jpg', 'portrait', 10),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-69.jpg', 'portrait', 11),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-99.jpg', 'portrait', 12),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-23.jpg', 'portrait', 13),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-40.jpg', 'portrait', 14),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-63.jpg', 'portrait', 15),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-38.jpg', 'portrait', 16),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-105.jpg', 'portrait', 17),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-53.jpg', 'portrait', 18),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-6.jpg', 'portrait', 19),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-4.jpg', 'portrait', 20),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-103.jpg', 'portrait', 21),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-97.jpg', 'portrait', 22),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-68.jpg', 'portrait', 23),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-102.jpg', 'portrait', 24),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-75.jpg', 'portrait', 25),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-52.jpg', 'portrait', 26),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-70.jpg', 'portrait', 27),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-9.jpg', 'portrait', 28),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-31.jpg', 'portrait', 29),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-87.jpg', 'portrait', 30),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-50.jpg', 'portrait', 31),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-101.jpg', 'portrait', 32),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-49.jpg', 'portrait', 33),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-42.jpg', 'portrait', 34),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-29.jpg', 'portrait', 35),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-17.jpg', 'portrait', 36),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-61.jpg', 'portrait', 37),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-45.jpg', 'portrait', 38),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-100.jpg', 'portrait', 39),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-111.jpg', 'portrait', 40),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-108.jpg', 'portrait', 41),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-39.jpg', 'portrait', 42),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-8.jpg', 'portrait', 43),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-46.jpg', 'portrait', 44),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-83.jpg', 'portrait', 45),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-74.jpg', 'portrait', 46),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-81.jpg', 'portrait', 47),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-82.jpg', 'portrait', 48),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-88.jpg', 'portrait', 49),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-1.jpg', 'portrait', 50),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-22.jpg', 'portrait', 51),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-96.jpg', 'portrait', 52),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-72.jpg', 'portrait', 53),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-66.jpg', 'portrait', 54),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-14.jpg', 'portrait', 55),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-76.jpg', 'portrait', 56),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-84.jpg', 'portrait', 57),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-18.jpg', 'portrait', 58),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-85.jpg', 'portrait', 59),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-27.jpg', 'portrait', 60),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-67.jpg', 'portrait', 61),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-73.jpg', 'portrait', 62),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-16.jpg', 'portrait', 63),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-71.jpg', 'portrait', 64),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-109.jpg', 'portrait', 65),
    ('portrait', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-30.jpg', 'portrait', 66),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-6.jpg', 'black and white', 1),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-14.jpg', 'black and white', 2),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-17.jpg', 'black and white', 3),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-9.jpg', 'black and white', 4),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white10.jpg', 'black and white', 5),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-15.jpg', 'black and white', 6),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-1.jpg', 'black and white', 7),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-2.jpg', 'black and white', 8),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-22.jpg', 'black and white', 9),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-4.jpg', 'black and white', 10),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-19.jpg', 'black and white', 11),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white11.jpg', 'black and white', 12),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-3.jpg', 'black and white', 13),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-18.jpg', 'black and white', 14),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-8.jpg', 'black and white', 15),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/Pre-Wedding-14.jpg', 'black and white', 16),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-20.jpg', 'black and white', 17),
    ('black-and-white', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-5.jpg', 'black and white', 18),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-12.jpg', 'pre wedding', 1),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-10.jpg', 'pre wedding', 2),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-16.jpg', 'pre wedding', 3),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-4.jpg', 'pre wedding', 4),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-1.jpg', 'pre wedding', 5),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-3.jpg', 'pre wedding', 6),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-19.jpg', 'pre wedding', 7),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-2.jpg', 'pre wedding', 8),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-8.jpg', 'pre wedding', 9),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-9.jpg', 'pre wedding', 10),
    ('pre-wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-11.jpg', 'pre wedding', 11),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n6.jpg', 'wedding', 1),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-4.jpg', 'wedding', 2),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-3.jpg', 'wedding', 3),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-5.jpg', 'wedding', 4),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n5.jpg', 'wedding', 5),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n1.jpg', 'wedding', 6),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n2.jpg', 'wedding', 7),
    ('wedding', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-1.jpg', 'wedding', 8),
    ('product', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-1.jpg', 'product', 1),
    ('product', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-6.jpg', 'product', 2),
    ('product', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-4.jpg', 'product', 3),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/MKS4079-scaled.jpg', 'graduation', 1),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-4.jpg', 'graduation', 2),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-5.jpg', 'graduation', 3),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A6.jpg', 'graduation', 4),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A3.jpg', 'graduation', 5),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A7.jpg', 'graduation', 6),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A18.jpg', 'graduation', 7),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A19.jpg', 'graduation', 8),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A21.jpg', 'graduation', 9),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-2.jpg', 'graduation', 10),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A4.jpg', 'graduation', 11),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A2.jpg', 'graduation', 12),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A20.jpg', 'graduation', 13),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-3.jpg', 'graduation', 14),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A24.jpg', 'graduation', 15),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A22.jpg', 'graduation', 16),
    ('graduation', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A1.jpg', 'graduation', 17),
    ('family', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-1.jpg', 'family', 1),
    ('family', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family.jpg', 'family', 2),
    ('family', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-5.jpg', 'family', 3),
    ('family', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-2.jpg', 'family', 4),
    ('family', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-3.jpg', 'family', 5),
    ('family', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-4.jpg', 'family', 6),
    ('art', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-5.jpg', 'art', 1),
    ('art', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-4.jpg', 'art', 2),
    ('art', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-3.jpg', 'art', 3),
    ('art', 'https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-1.jpg', 'art', 4)
) as v(slug, url, alt, sort_order)
  on p.slug = v.slug;

insert into public.studio_updates (title, body, created_at)
values
  (
    'Booking note',
    'To secure a date, book at least 10 days in advance. Studio shoot deposits are non-refundable.',
    '2024-11-01T10:00:00Z'
  ),
  (
    'Studio hours',
    'Monday to Saturday 9:00–18:00. Sunday sessions are available on request.',
    '2024-10-15T10:00:00Z'
  );
