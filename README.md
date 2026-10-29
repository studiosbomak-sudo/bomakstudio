# Bomak Studios

Cinematic photography portfolio + client/admin dashboards built with Next.js, Supabase, Stripe, and Vercel.

## Stack

- **Next.js** (App Router) + TypeScript + Tailwind CSS
- **GSAP** + **Lenis** for preloaders and scroll motion
- **Supabase** Auth, Postgres, Storage
- **Stripe** Checkout for service packages
- **Vercel** deployment

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Supabase/Stripe env vars the public site runs on **mock content** so you can review UI and animations immediately.

## Environment

See [`.env.example`](.env.example). Secrets stay in env / Vercel — the admin Stripe panel only shows connection status.

## Supabase setup

1. Create a Supabase project.
2. Run [`supabase/migrations/20260327190000_initial_schema.sql`](supabase/migrations/20260327190000_initial_schema.sql) in the SQL editor (or `supabase db push`).
3. Optionally run [`supabase/seed.sql`](supabase/seed.sql).
4. Create your user via `/signup`, then promote to admin:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

## Stripe setup

1. Add test keys to `.env.local`.
2. Create a webhook endpoint pointing to `/api/stripe/webhook` for `checkout.session.completed`.
3. In **Admin → Packages**, create packages with “Create Stripe product/price”.
4. Clients sign in and order from `/services`.

## Admin & client

| Area | Path |
|------|------|
| Public site | `/` |
| Client dashboard | `/dashboard` |
| Admin CMS | `/admin` |

## Deploy (Vercel)

1. Push the repo and import into Vercel.
2. Add the same env vars (Production + Preview).
3. Set `NEXT_PUBLIC_SITE_URL` to your domain.
4. Point Stripe live webhook to `https://your-domain/api/stripe/webhook`.

## Agent skills

Project skills live under `.agents/skills/` (React best practices, web design guidelines, Supabase, etc.).
