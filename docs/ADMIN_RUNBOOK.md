# Bomak Studios — Admin runbook

## First-time setup

1. Apply the SQL migration in Supabase.
2. Sign up at `/signup` with your studio email.
3. Promote yourself:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

4. Add Stripe + Supabase keys in Vercel (or `.env.local`).
5. Create a Stripe webhook → `https://your-domain/api/stripe/webhook` for `checkout.session.completed`.

## Daily operations

| Task | Where |
|------|--------|
| Post new portfolio work | Admin → Portfolio |
| Publish a journal post | Admin → Blog (markdown) |
| Announce studio news | Admin → Updates (shows on client dashboard) |
| Add a billable package | Admin → Packages (optionally sync Stripe price) |
| Check payment wiring | Admin → Stripe |
| Edit contact / about copy | Admin → Settings |

## Ordering flow

1. Client creates an account and signs in.
2. Client opens `/services` and clicks **Order with Stripe**.
3. Stripe Checkout collects payment.
4. Webhook marks the order `paid`.
5. Client sees it under Dashboard → Orders.

## Security notes

- Never paste `STRIPE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` into the admin UI.
- Keep those only in Vercel environment variables.
- Only users with `profiles.role = 'admin'` can access `/admin`.
