# Deployment runbook

## Current release boundary

- Vercel project: `ook-mufrohim-partner`; app root is repository root.
- Framework: Next.js. `pnpm-lock.yaml` is authoritative; Node requirement is `>=20.9.0` from `package.json`.
- Pushes to `codex/nextjs-rebuild` create Preview deployments. Do not promote, alias, merge to `main`, change DNS, or deploy Production without the owner writing exactly `IZIN PRODUCTION: ya`.
- Standard Deployment Protection remains enabled. A protected Preview may redirect unauthenticated requests to Vercel SSO and return `X-Robots-Tag: noindex`; access it while signed in to Vercel. Do not disable protection.
- Confirm in Project Settings → General that Framework Preset is Next.js, Root Directory is blank/repository root, Build and Install Commands use defaults, Output Directory is blank, and Node.js Version meets `>=20.9.0`. Keep Production Branch as `main`.

## Local checks and Preview release

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

In another terminal, run `BASE_URL=http://127.0.0.1:3000 pnpm smoke` (PowerShell: `$env:BASE_URL='http://127.0.0.1:3000'; pnpm smoke`). Push the approved working branch to GitHub and wait for Vercel's Preview status to become Ready. Record both the unique deployment URL and branch alias. Verify pages in a Vercel-authenticated browser; an unauthenticated 302 to SSO is expected and is not an app 404.

The smoke script can use a Vercel protection bypass token supplied locally as `VERCEL_PROTECTION_BYPASS_TOKEN`; never commit it or print it. Prefer the signed-in browser where possible.

## Environment variable checklist

Names below are taken from `.env.example` and runtime references. Values were not inspected or printed here. Check availability in Vercel Project → Settings → Environment Variables and record only whether each name exists for the stated scope.

| Variable | Purpose | Visibility | Preview | Production |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical/site base URL | Public | Set to Preview URL if validating canonical there; confirm desired policy | `https://www.ookmufrohim.com` after authorization |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase endpoint | Public | Required for CMS/auth | Required for CMS/auth |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase browser-safe key, protected by RLS | Public | Required for CMS/auth | Required for CMS/auth |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side writes/admin operations | Secret, server-only | Required for enabled write endpoints | Required for enabled write endpoints |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile widget | Public | Required to enable contact form | Required to enable contact form |
| `TURNSTILE_SECRET_KEY` | Turnstile server verification | Secret, server-only | Required to enable contact form | Required to enable contact form |
| `CONTACT_FORM_ENABLED` | Explicit feature switch | Non-secret | Keep `false` until Preview backend verification | Keep `false` until Production setup and verification |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional contact button | Public | Optional; only verified firm number | Optional; only verified firm number |

Do not place service-role or Turnstile secrets in any `NEXT_PUBLIC_*` variable. `.env.example` contains names and empty placeholders only. The current code returns a safe 503 from the contact endpoint when required backend settings are absent; the public contact page retains its mailto fallback. Admin/CMS feature operation is not confirmed until a real authenticated test is performed.

## Supabase setup (owner action)

1. Prefer a dedicated Supabase project for Preview; do not point Preview at Production data unless the owner explicitly chooses that risk.
2. Review `supabase/schema.sql` and any `supabase/migrations/*.sql` before applying. No migration was run during this release. Obtain owner confirmation before applying any SQL; never run destructive SQL or disable RLS.
3. Create the admin user through Supabase Auth; set admin authorization only according to the repository's existing policy. Never place a password in chat or source control.
4. In Authentication → URL Configuration, add the exact protected Preview URL and approved Production URL/redirect URLs. Owner should confirm final URLs.
5. Verify RLS on all tables. Public may read only published insights; consultation messages must not be public-readable; writes must be server-authorized.
6. If Storage is used, review bucket policies and confirm the `*.supabase.co` image pattern in `next.config.ts`.
7. Add variables yourself in Vercel Settings → Environment Variables. Select Preview/Production scopes separately. Do not paste values into chat.

## Cloudflare Turnstile setup (owner action)

1. Create a Turnstile widget and allow the exact Preview hostname plus `ookmufrohim.com` and `www.ookmufrohim.com` only when preparing Production.
2. Add the public site key to `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; add the secret to `TURNSTILE_SECRET_KEY` (server-only).
3. Keep `CONTACT_FORM_ENABLED=false` until the server-side Siteverify flow, Supabase insert, success state, and failure state have been tested on Preview with non-sensitive test data.
4. Do not submit real client or case information during testing. Remove only the test row using the normal recoverable workflow.

## Production release gate

Production has not been promoted. Before release, require the exact authorization phrase above, confirm Production env variables are present, review domain and canonical/redirect choices, review old URL mappings in `next.config.ts`, and run smoke/Lighthouse against the deployed Production domain after authorization. Do not change DNS or Production aliases as part of a Preview release.

## Rollback

- Before any future release, record the current Production deployment ID from Vercel Deployments. No Production deployment ID was changed by this Preview work.
- If a future Production release causes 5xx, broken consultation, or severe SEO problems, use Vercel Dashboard → Deployments → previous known-good Production deployment → Promote to Production. This is a Production action and requires owner authorization.
- Code rollback: create a revert commit for the release/merge commit; do not use `reset --hard` or force-push.
- Database rollback: only use a reviewed additive migration's safe reverse procedure. Never reset or delete production data as a rollback.

## Current limitations

Vercel CLI is not installed in the workspace, so env-name inventory and project settings were not queried through CLI. Dashboard verification confirms the new Preview is Ready; unauthenticated HTTP redirects to Vercel SSO and carries `X-Robots-Tag: noindex`. Supabase/Turnstile values and CRUD/form submission remain unverified until the owner configures them.
