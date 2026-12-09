# OOK MUFROHIM & PARTNERS

Next.js App Router website, TypeScript, pnpm, Supabase-backed Insight/admin features, and Cloudflare Turnstile contact protection.

## Commands

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm start
pnpm smoke
```

Set `BASE_URL` to the site to smoke-test, for example `BASE_URL=http://127.0.0.1:3000 pnpm smoke`. The Vercel Preview may require authentication; see [docs/DEPLOY.md](docs/DEPLOY.md).

## Deployment

Preview and Production procedures, environment variable names, Supabase and Turnstile setup, and rollback notes are in [docs/DEPLOY.md](docs/DEPLOY.md) and [docs/PRODUCTION-CHECKLIST.md](docs/PRODUCTION-CHECKLIST.md). Production changes require the owner's explicit written authorization.
