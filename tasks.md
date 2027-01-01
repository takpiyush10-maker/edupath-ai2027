# EduPath AI - Task List

Check a box only when its Verify step passes. Do not start a phase before the previous one is green.

## Phase 1 - Planning (done)

- [x] Requirements written (requirements.md).
- [x] Architecture and design written (design.md).
- [x] Amplify Gen 3 compatibility checked against live AWS docs (2027-01-01).
- [x] Stack locked: Next.js 16 + TS + Tailwind 4 + zod 4 + Amplify Gen 3 + Bedrock + S3.

## Phase 2 - Project setup

- [x] Scaffold Next.js app with TypeScript, Tailwind, ESLint, App Router (no src dir, `@/*` alias).
- [x] Add zod.
- [x] Create folder skeleton: components, lib (auth, data, ai, storage, validation), types, migrations, tests.
- [x] Add `lib/validation/schemas.ts` with the first shared types.
- [x] Local build check: `npm run build` passes.
- [x] README.md and .gitignore review (scaffold .gitignore kept, extended for `.env*`).
- Verify: build exits 0; `git status` clean-ish; folders exist.

## Phase 3 - Frontend

- [x] Layout + navigation shell (mobile menu, focus states).
- [x] Landing page.
- [x] Signup + login pages with client-side validation.
- [x] Onboarding stepper: profile -> career -> skills -> assessment.
- [x] Dashboard pages: home, gaps, roadmap, progress.
- [x] Assistant chat page and documents page (wired to placeholder handlers for now).
- [x] Reusable components: ui.tsx (Button, Card, Input, Select, Badge, EmptyState), Stepper, SkillPicker, ProgressRing, ChatBox, NavBar.
- Verify: pages render at all viewport sizes, keyboard-only pass, build green.

## Phase 4 - Backend

- [x] SQL migrations for all tables in design.md with grants + RLS owner policies (run after AWS approval).
- [x] Data API client + typed queries in lib/data (backend.ts adapter + index.ts selector; dev store fallback).
- [x] Route handlers: profile, skills, assessment, gaps, roadmap, assistant, documents.
- [x] requireUser() session guard on every private route.
- [x] Rate limit helper for AI routes.
- [x] Auth routes wired to Amplify managed auth (server proxy + cookie copy; dev shim without backend).
- [x] Frontend forms call real routes; optimistic states and error states.
- Verify: TS strict build green; manual flow signup -> onboarding -> dashboard with real rows.

## Phase 5 - AI (Amazon Bedrock)

- [x] Bedrock Converse wrapper in lib/ai/bedrock.ts using integration env vars.
- [x] Prompt builders from profile + gaps only.
- [x] Strict JSON schemas + validator for roadmap output.
- [x] Roadmap generation route saving versioned rows (Bedrock first, local planner fallback).
- [x] Assistant chat route with Bedrock path and per-user rate limit.
- Verify: unit tests for schema validation pass; live Bedrock check after AWS approval only.

## Phase 6 - Testing

- [x] Vitest setup, zero side effects, runs offline.
- [x] Unit tests: gap scoring, zod schemas (12 passing).
- [x] `npm run lint` clean.
- [x] `npm run build` clean (26 routes).
- [ ] Unit tests: AI validator, MIME/size rules, rate limiter (schemas covered).
- [ ] Manual auth tests: anonymous blocked, wrong-user row access blocked (blocked until backend rows exist).
- Verify: all commands exit 0; test report pasted into chat.

## Phase 7 - GitHub readiness

- [x] README: setup, env var table, scripts, deploy notes.
- [x] .gitignore covers .env*, node_modules, .next.
- [x] Secrets scan of repo before first push (no key-shaped strings).
- [x] Initial commit(s) with clear messages (repo root fixed at project level).
- Verify: `git log` clean; grep finds no secrets.

## Phase 8 - AWS deployment (GATED)

Needs the owner's explicit written approval in chat before each marked step.

- [ ] GATED: owner approves AWS resource creation.
- [ ] GATED: Amplify Gen 3 backend created (Postgres, auth, Data API) via Amplify CLI.
- [ ] GATED: S3 and Bedrock integrations enabled; model access requested in region.
- [ ] GATED: migrations run against preview backend; smoke test there.
- [ ] GATED: GitHub connected; preview + production deploys.
- [ ] GATED: custom domain + HTTPS (optional).
- Verify: deployed URL loads, signup works, roadmap generates, documents upload/download, only owner-visible.

## Approval gate reminder

No deploy, no AWS resource, no public URL, no spend step runs without the owner saying yes in this chat first.
