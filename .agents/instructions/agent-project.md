---
id: project
title: 'Project-specific instructions'
load_when: 'anything specific to this project: its own conventions, guardrails, environments or vocabulary not covered by another section'
triggers: []
paths: []
---

# Project-specific instructions

> Project-owned overlay. The boilerplate delivers this file once and never overwrites it; every other file in this folder is synced from upstream. Write this project's own rules here, one heading per topic, instead of editing `AGENTS.md` or a synced section. Knowledge about the system under test belongs in a project context skill (`<aspect>-context`), not here.

Add `triggers:` regex sources to the frontmatter above when a rule here should be routed by keyword (the hook reads them), and keep every `NEVER` / `MUST` line reachable: cite `Rule #N`, binding: `/<skill>`, or enforced: `bun run <script>` (checked by `bun run instructions:check`).

## Project context skills

One row per skill this project authored: the `<aspect>-context` skills `project-context` mode `context-skill` creates, and any other skill the project added. The skill router in `agent-skills-and-mcps.md` is synced, so `bun sync` overwrites a row written there; this file is never overwritten. Add each skill's trigger phrases to `triggers:` above as regex sources too, so the hook routes this file when a prompt names them. `bun run instructions:check` fails a row whose `.agents/skills/<slug>/SKILL.md` does not exist.

| Skill | Trigger | Purpose |
|---|---|---|

## Business context maps

The data, E2E and API maps of the target live in `business-data-context`, `business-e2e-context` and `business-api-context`; read them with `bun run context:map <slug>`. The master test plan is the `## Master Test Plan` section of the `QA Master Test Plan` Epic in Jira (`qa.qa_epics.master_test_plan_epic` in `.agents/project.yaml`), cached by `bun run jira:sync-issues`.

## Project Assessment (Phase 1)

Assessment Date: 2026-12-03

Scope: the target app `/Users/edgarbrando/Desktop/bunkai/upex-bunkai-tms` (read-only, checked out on `staging` at the commit `40d47447`). Paths below are in the target repo unless marked `qa:`.

### Testing Maturity: 2/4
- Current state: Moderate
- Test files: 411 (`*.test.ts` and `*.test.tsx`: lib 253, app 58, cli 54, components 23, scripts 22, root 1)
- Frameworks: Bun test runner (`bun test`) with happy-dom; no Playwright, Cypress or Vitest in the target
- Coverage: unknown (no coverage script or report)
- Browser E2E: none in the target; E2E is the QA repo's job (`qa:tests/`)

### Documentation State: Complete
- README: yes (`README.md` is the generic boilerplate README, not product documentation)
- API docs: yes (`public/openapi.json` generated from route modules, served at `/api/docs`; `.context/SRS/api-contracts.yaml`)
- Architecture: yes (`.context/SRS/architecture-specs.md`, 50+ ADRs in `.context/ADR/`)
- Setup guide: yes (`.context/business/project-dev-guide.md`, `docs/workflows/`)
- Product docs: PRD, personas, user journeys, business maps and a domain glossary under `.context/PRD/` and `.context/business/` (self-reported as synced to code on 2026-08-12, so they are treated as input, not as truth)

### Code Quality
- [x] ESLint: configured (`eslint.config.js`, `@antfu/eslint-config`, tooling config split)
- [x] Prettier: configured (`.prettierrc`, scope limited to json, yml, css, html)
- [x] TypeScript: strict (`tsconfig.json` `strict: true`)
- [x] Pre-commit hooks: configured (`.husky/pre-commit`, `pre-push`, `commit-msg`, `framework-gates.sh`, lint-staged, OpenAPI freshness gate)

### CI/CD Maturity: Basic (unverified)
- No `.github/workflows/` in the checkout. `gh workflow list` reports one active workflow named `tests`, so a pipeline exists on another ref or is generated; its steps are not read.
- Deploy is Vercel with two crons (`vercel.json`). No monitoring or error-tracking dependency found.

### Identified Risks

| Risk | Severity | Evidence (path only) | Mitigation |
|------|----------|----------------------|------------|
| No browser E2E or contract tests against the deployed app | MEDIUM | `package.json` (no E2E tooling) | Build the KATA E2E and API suites in the QA repo against staging |
| CI definition not visible in the default-branch checkout | MEDIUM | `.github/` (absent) | Read the `tests` workflow from its branch in Phase 2; confirm what gates a merge |
| Default GitHub branch is `staging`, production line is `main` | MEDIUM | `.context/release/pending-production-v2.md` | Confirm the promotion flow before planning regression runs |
| dbhub target environment unconfirmed | MEDIUM | `dbhub.toml` | Confirm which Supabase project it reads before any data-dependent test design |
| No coverage measurement | LOW | `package.json` | Record as a baseline gap; not a QA-repo blocker |
| Dependency audit not run (no installs allowed in discovery) | LOW | `bun.lock` | Run an audit in a later phase on a copy |
| Hardcoded secret sweep | none | The only pattern hits are test fixtures and design-token constants: `app/design-tokens/page.tsx`, `app/api/v1/projects/[id]/tracker-settings/route.test.ts`, `app/api/v1/projects/[id]/tracker-settings/check/route.test.ts`, `app/api/v1/workspaces/[id]/jira-connection/check/route.test.ts`, `lib/supabase/realtime-auth.test.ts`, `components/providers/auth-context.test.ts`, `cli/lib/ui/events.ts` | No action; no real secret found. Env files are not tracked except the schema and example files |

### Phase Prioritization

- Phase 1: Normal, the app ships its own business docs and a 55-table schema to cross-check
- Phase 2: Extended, 112 documented API paths, 122 migrations and RPC-heavy authorization
- Phase 3: Normal, infra is Vercel plus Supabase and the CI definition still needs reading
- Phase 4: Extended, no E2E exists in the target and the QA repo builds it from zero

### Blockers
- [ ] Confirm the dbhub target environment (owner of `dbhub.toml`)
- [ ] Locate the `tests` workflow definition and its run history
- [ ] Obtain staging login credentials through the secret manager, by variable name only
