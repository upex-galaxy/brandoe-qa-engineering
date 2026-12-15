# Project Configuration

> Project: brandoe-qa-engineering (Jira key BK)
> Generated: 2026-12-03
> Path convention: `target:` = the app under test (`/Users/edgarbrando/Desktop/bunkai/upex-bunkai-tms`), `qa:` = this QA repo.

## Repositories

| Repository | URL | Branch | Purpose |
|------------|-----|--------|---------|
| upex-bunkai-tms (target, read-only for QA) | https://github.com/upex-galaxy/upex-bunkai-tms | staging (GitHub default branch; `main` is the production line per the app's own docs) | Bunkai test management system: web app + REST API + Supabase schema, one Next.js package |
| brandoe-qa-engineering (this QA repo) | https://github.com/upex-galaxy/agentic-qa-boilerplate (template origin; the project remote is not verified) | main | KATA / Playwright test framework, QA context and skills for the target |

Source: `gh repo view upex-galaxy/upex-bunkai-tms` (name, `defaultBranchRef` = staging, visibility PUBLIC, empty description); `qa:package.json` repository field.

## Tech Stack

The target is a single package (no workspaces, no `turbo.json` or `pnpm-workspace.yaml`).

### Frontend (target, one package)
- Framework: Next.js 15 App Router, React 19 (`target:package.json`)
- Language: TypeScript 5.9, `strict: true` (`target:tsconfig.json`)
- Styling: Tailwind CSS 3.4, Radix UI primitives, lucide-react, sonner toasts, cmdk command palette (`target:package.json`, `target:components/ui/`)
- State and data: React context providers (`target:components/providers/`), TanStack Table, dnd-kit, Monaco editor, Scalar API reference (`target:app/api/docs/`)
- i18n: none found (no locales, i18n or messages folders)

### Backend (target, same package)
- Framework: Next.js route handlers under `target:app/api/v1/**` (about 112 documented paths in `target:public/openapi.json`)
- Language: TypeScript, Zod 4 with `@asteasolutions/zod-to-openapi`; OpenAPI is generated (`openapi:gen`, `openapi:check`)
- ORM: none. Data access goes through the Supabase client and Postgres RPC functions (`target:lib/supabase/rpc.ts`, `target:supabase/migrations/`)
- Integrations: Stripe (billing), Resend (email), Jira (Atlassian, per-workspace credentials), Supabase Realtime

### Database
- Type: PostgreSQL (55 tables in schema `public`, read through the read-only dbhub MCP)
- Provider: Supabase (Auth, Realtime, Storage); 122 SQL migrations in `target:supabase/migrations/` are authoritative
- Access: dbhub MCP (`target:dbhub.toml`); which environment its connection points at is not verified. Connection variables are named in `target:.env.example` (`POSTGRES_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`); values are never recorded here.

### Infrastructure
- Cloud: Vercel (`target:vercel.json` with two crons: `/api/v1/admin/send-digest` daily 08:00, `/api/v1/admin/storage-cleanup` daily 03:00)
- CI/CD: no workflow on `staging` or `main` (`target:.github/` does not exist). The registered `tests` workflow (`.github/workflows/tests.yml`) exists only on branch `chore/test-guard-ci`: `bun install`, `bun run types:check`, `bun test --timeout=20000` on pull requests to `staging`/`main` and pushes to `staging`; last run failed. Vercel handles build and deploy.
- Commands (target, from `target:package.json`): `bun install`, `bun run dev`, `bun run build`, `bun test`, `bun run types:check`, `bun run lint:check`, `bun run openapi:check`, `bun run release:check`. Health: `GET /api/v1/health`.
- Auth for tests: `POST /api/v1/auth/signin` with `{ email, password }` returns a Supabase session (cookies set) and a PAT for `Authorization: Bearer`.
- Monitoring: none found in `target:package.json`

### QA repo (this repository)
- Runner: Playwright (`@playwright/test` ^1.65) on Bun, KATA architecture, Allure reporting, `eslint` (antfu config), `oxlint`, `prettier`, `husky` (`qa:package.json`)

## Environments

| Environment | URL | Purpose | Access |
|-------------|-----|---------|--------|
| Local | http://localhost:3000 | Dev (`next dev` in the target) | Direct; uses the shared Supabase project |
| Staging | https://staging-upexbunkai.vercel.app | Pre-prod testing, default test env (`qa:.agents/project.yaml` `testing.default_env`); branch `staging`, Vercel on push | Public URL (HTTP 307 on `curl -sI`); app login required, credentials by variable name only |
| Production | https://upexbunkai.vercel.app | Live; branch `main`, promoted from `staging` | Read-only for QA (`qa:.agents/project.yaml` `project.webapp_domain`); HTTP 307 on `curl -sI` |

One Supabase project backs all three environments until the product release (target rule MVP-ONE-DATABASE), so the dbhub MCP reads that shared database whichever environment is under test.

QA and API environments for the QA repo (`api_url`, `db_mcp`, `api_mcp`) are still `null` in `qa:.agents/project.yaml`.

## Tools and Access

- Issue tracker: Jira, project key BK. The site host lives only in `issue_tracker.atlassian_url` of `qa:.agents/project.yaml` (read it with `bun run --silent jira:url`). `issue_tracker`, `issue_tracker_cli` and `tms_cli` are set there too.
- Database: read-only dbhub MCP against the Supabase Postgres.
- Docs: the target's own `target:.context/` (PRD, SRS, ADR, business maps), published product tour in `target:docs/presentations/`.
- API contract: `target:public/openapi.json` (generated by `openapi:gen` from per-route `*.openapi.ts`, also served at `/api/openapi`; Scalar UI at `/api/docs`). Feed `bun run api:sync` with `--url <env>/api/openapi` or the file; `qa:api/openapi-types.ts` has not been regenerated from it yet.

## Access Checklist

- [x] Repository read access (target cloned locally; `gh` authenticated)
- [x] Database access (dbhub MCP, read-only; target environment unconfirmed)
- [ ] Issue tracker access (Jira host and key configured; CLI and credentials not verified in this phase)
- [x] Staging environment reachable (HTTP 307 on a plain `curl -sI`; login credentials not verified)
- [ ] CI/CD visibility (no workflow files in the target checkout; `tests` workflow visible only through `gh workflow list`, run history not read)

## Discovery Gaps

- [x] dbhub environment: resolved with medium confidence, it reads the single shared Supabase project (MVP-ONE-DATABASE); pooler host not inspected.
- [ ] CI definition: the `tests` workflow lives only on unmerged branch `chore/test-guard-ci` and its last run failed; no CI runs on `staging` or `main`.
- [ ] Default branch is `staging` on GitHub while `main` is the production line: confirm the promotion flow (`target:.context/release/`).
- [ ] The QA repo's own remote URL and branch protection are not verified.
- [ ] Issue tracker CLI and TMS CLI (`acli`, `bun xray`) are unset in `qa:.agents/project.yaml`.
- [ ] `api_url` for every environment is unset; the API is served from the same host as the web app (`/api/v1`), to be confirmed.
- [ ] Production observability (error tracking, uptime) is not visible from the code.
