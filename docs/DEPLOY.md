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

The smoke script does not bypass Deployment Protection. Use the signed-in Vercel browser for protected Preview pages or the authenticated Vercel CLI (`vercel curl`) after the owner signs in.

## Environment variable checklist

Names below are taken from `.env.example` and runtime references. Values were not inspected or printed here. Check availability in Vercel Project → Settings → Environment Variables and record only whether each name exists for the stated scope.

| Variable | Purpose | Visibility | Preview | Production |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical/site base URL | Public | Set to the approved Preview branch URL | Not configured in this task |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase endpoint | Public | Required for CMS/auth | Not configured in this task |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase browser-safe key, protected by RLS | Public | Required for CMS/auth | Not configured in this task |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side writes/admin operations | Secret, server-only | Required for enabled contact writes | Not configured in this task |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile widget | Public | Official test key until a Preview widget exists | Not configured in this task |
| `TURNSTILE_SECRET_KEY` | Turnstile server verification | Secret, server-only | Official test key until a Preview widget exists | Not configured in this task |
| `CONTACT_FORM_ENABLED` | Explicit feature switch | Non-secret | Keep `false` until database, RLS, auth, and form tests pass | Not configured in this task |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional contact button | Public | Optional; only verified firm number | Not configured in this task |

Do not place service-role or Turnstile secrets in any `NEXT_PUBLIC_*` variable. `.env.example` contains names and empty placeholders only. The current code returns a safe 503 from the contact endpoint when required backend settings are absent; the public contact page retains its mailto fallback. Admin/CMS feature operation is not confirmed until a real authenticated test is performed.

## Supabase setup (owner action)

1. Authenticate local CLIs interactively with `pnpm dlx supabase login` and `pnpm dlx vercel login`; then confirm `pnpm dlx supabase projects list` and `pnpm dlx vercel whoami`.
2. Select only a project clearly named for Preview/Staging or create `ook-mufrohim-preview` in the owner's organization. Never reuse the currently open/unknown-purpose Supabase project. Keep the database password in `%USERPROFILE%\ook-secrets\preview-db.txt` with owner-only access; never pass it in a committed command or report.
3. Review `supabase/migrations/*.sql`, run `pnpm dlx supabase db push --dry-run`, inspect the output, then apply only to the dedicated Preview project. The tracked migration creates `profiles`, `insights`, `site_stats`, `consultation_requests`, and the `insight-covers` bucket; it enables RLS and grants public reads only for published insights, with admin-only writes/consultation reads. The migration contains no DROP/TRUNCATE/DELETE statement or mass data backfill. `supabase/schema.sql` is an untracked legacy draft and must not be applied.
4. Verify RLS is enabled for every `public` table and test anonymous read of consultation requests and anonymous insight writes are denied.
5. Set Supabase Auth Site URL and redirect URLs to the protected Preview branch alias and current deployment only; disable public sign-up. Do not include Production domains.
6. Create the admin user through the local hidden-password script; never place a password in chat or source control.
7. Add only Preview-scoped variables in Vercel Settings → Environment Variables or with the authenticated CLI. Do not paste values into chat. Production variables remain unset.

## Cloudflare Turnstile setup (owner action)

1. If Cloudflare API credentials are unavailable, Preview may use only the official test pair documented at [Cloudflare Turnstile testing](https://developers.cloudflare.com/turnstile/troubleshooting/testing/): site key `1x00000000000000000000AA` and secret `1x0000000000000000000000000000000AA`. The test pair always passes and is not a production credential.
2. With Cloudflare API credentials, create a separate Preview widget limited to the current Preview hostnames, and keep Production hostnames out of it.
3. Add the public site key to `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; add the secret to `TURNSTILE_SECRET_KEY` (server-only). Do not enable the contact form until the Preview database and service-role key are in place.
4. Keep `CONTACT_FORM_ENABLED=false` until the server-side Siteverify flow, Supabase insert, success state, and failure state have been tested on Preview with non-sensitive test data.
5. Do not submit real client or case information during testing. Remove only the test row using the normal recoverable workflow.

## Admin account and local validation

`scripts/create-admin.mjs` is a local-only helper, not an application route. After a Preview Supabase project is configured, run `node scripts/create-admin.mjs <admin-email>` from an interactive terminal with `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the process environment. It reads the password without terminal echo, requires 14 characters, creates a confirmed Supabase Auth user, then assigns the existing `profiles.role=admin` role. Do not put the password in a command argument, environment variable, chat, or source control. The admin email must be supplied by the owner; `info@ookmufrohim.com` is a public contact address, not assumed to be the admin login.

`src/lib/env.ts` validates the runtime variable names and types. When the contact form switch is enabled, all required Supabase and Turnstile fields must be present; invalid/missing configuration fails closed and logs variable names only.

## Production release gate

Production has not been promoted. Follow [PRODUCTION-CHECKLIST.md](PRODUCTION-CHECKLIST.md) only after the exact authorization phrase above. Do not change DNS or Production aliases as part of a Preview release.

## Rollback

- Before any future release, record the current Production deployment ID from Vercel Deployments. No Production deployment ID was changed by this Preview work.
- If a future Production release causes 5xx, broken consultation, or severe SEO problems, use Vercel Dashboard → Deployments → previous known-good Production deployment → Promote to Production. This is a Production action and requires owner authorization.
- Code rollback: create a revert commit for the release/merge commit; do not use `reset --hard` or force-push.
- Database rollback: only use a reviewed additive migration's safe reverse procedure. Never reset or delete production data as a rollback.

## Current limitations

The CLIs were run ephemerally via `pnpm dlx`, but Vercel reports `Logged out` and Supabase reports `AccessTokenRequiredError`; `.vercel/project.json` is absent. No environment variables exist in Vercel. The currently open Supabase project was not selected because its Preview/Staging purpose could not be verified. No Supabase project, migration, Turnstile widget, Preview variable, or admin account was changed/created in this session. Cloudflare API credentials are absent, so the official test pair is documented but not yet added. `info@ookmufrohim.com` is present as the public contact email, but there is no confirmed admin login email. Production was not configured.

To unblock the remaining authenticated tasks, the owner must run `pnpm dlx vercel login` and `pnpm dlx supabase login` in an interactive terminal, then provide the exact admin login email (do not send the password). After that, rerun the Preview-only setup. Do not create a Deployment Protection bypass secret.
