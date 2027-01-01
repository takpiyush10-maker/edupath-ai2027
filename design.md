# EduPath AI - Design

## Stack (verified)

- Next.js 16.5.3 (App Router), React 19, TypeScript 5.
- Tailwind CSS 4.
- zod 4 for input validation.
- AWS Amplify Gen 3: managed hosting, managed Postgres backend, managed auth (Better Auth based), Data API.
- Amazon Bedrock through the Amplify integration, called server-side only.
- Amazon S3 through the Amplify integration, private bucket, presigned URLs.

## Why not Cognito / Gen 2

AWS docs (read 2027-01-01): Amplify Gen 3's backend auth is managed Better Auth. Cognito user pools are the Gen 1/Gen 2 pattern. The owner banned Gen 2 and asked for Gen 3, so the app uses Gen 3 managed auth. It still gives sign-up, login, sessions, and per-user data rules, with no IAM setup by us. If Cognito ever becomes mandatory, that is a Gen 2/CDK migration and a new decision.

## Architecture

```
Browser (Next.js pages, Tailwind UI)
   | HTTPS, same origin
   v
Next.js server code (app/api route handlers + server actions)
   |-- session check (Amplify auth, server-side)
   |-- zod validation
   |-- Data API (HTTPS, PostgREST style) --> managed Postgres
   |-- S3 integration (env-var bucket)  --> presigned upload/download
   |-- Bedrock integration (env vars)   --> Converse API, Claude
```

The browser never holds AWS credentials. Server code runs with the Amplify environment IAM role. That role is the only credential path, and Amplify manages it.

## Folder structure

```
edupath-ai/
  app/
    layout.tsx, page.tsx           # landing
    (auth)/login/page.tsx
    (auth)/signup/page.tsx
    onboarding/
      profile/page.tsx              # education background
      career/page.tsx               # target careers
      skills/page.tsx               # current skills + levels
      assessment/page.tsx            # skill quiz
    dashboard/
      page.tsx                      # home / summary
      gaps/page.tsx
      roadmap/page.tsx
      progress/page.tsx
    assistant/page.tsx              # AI career chat
    documents/page.tsx
    api/
      auth/[...amplify]/route.ts    # auth endpoints
      profile/route.ts
      skills/route.ts
      assessment/route.ts
      gaps/route.ts
      roadmap/route.ts              # POST generate, GET latest
      assistant/route.ts             # chat, rate-limited
      documents/route.ts            # POST presign upload, GET presign download
  components/                       # Button, Card, Stepper, SkillPicker, ProgressRing, ChatBox...
  lib/
    auth.ts                          # session helper, requireUser()
    data/client.ts                   # Data API client (env-configured)
    data/queries.ts                  # typed CRUD helpers
    ai/bedrock.ts                    # Converse call wrapper
    ai/prompts.ts                    # prompt builders
    ai/schemas.ts                    # strict JSON schemas for AI output
    ai/gaps.ts                       # deterministic gap scoring
    storage/s3.ts                    # presign helpers, type/size rules
    validation/schemas.ts            # all zod schemas in one place
    ratelimit.ts                     # per-user counter in Postgres
  migrations/                       # SQL table definitions
  types/                            # shared interfaces
  tests/
```

## Data model (managed Postgres)

- profiles: user_id (unique), education_level, field_of_study, target_careers (jsonb), created_at, updated_at.
- skills: id, user_id, name, category (technical|soft), self_level (0-5), assessed_level (nullable).
- assessments: id, user_id, skill_name, questions (jsonb), answers (jsonb), score, taken_at.
- career_templates: career_key (unique), title, required_skills (jsonb: [{name, min_level, why}]).
- skill_gaps: id, user_id, career_key, missing (jsonb), weak (jsonb), computed_at.
- roadmaps: id, user_id, career_key, version, plan (jsonb), model, created_at.
- roadmap_items: id, roadmap_id, step_no, title, kind (course|project|resource|cert), status (todo|doing|done), detail (jsonb).
- documents: id, user_id, s3_key, type, size_bytes, created_at.
- rate_limits: user_id, route, window_start, count.

Ownership rule for every table: a row is readable and writable only by its user_id. Enforced in route handlers, and reflected in Data API access rules where the backend supports it.

## Deterministic gap engine

Before any AI call: load career_template.required_skills and the student's best skill levels (assessed level wins over self level). A skill is "missing" if absent, "weak" if below min_level. Store the result in skill_gaps. This makes the core app testable and AI-independent; Bedrock only turns gaps into a learning plan.

## Bedrock flow

1. Route handler: requireUser(), zod-validate input, rate-limit check (rate_limits table).
2. Build a prompt from the student's profile, skills, and computed gaps only.
3. Call Bedrock Converse API through integration env vars. Model id set via server env (`BEDROCK_MODEL_ID`), default a Claude model available in the chosen region.
4. Parse the reply against ai/schemas.ts (strict). One retry with a "return only valid JSON" nudge. On second failure, return a friendly error and log the shape mismatch (never the raw reply).
5. Save a new versioned row in roadmaps + roadmap_items.
6. Assistant chat uses the same guardrails, returns plain text, and never receives other users' data in the prompt.

## S3 flow

- Upload: browser POSTs metadata to /api/documents. Handler checks session, MIME (pdf/png/jpg/jpeg), size <= 10 MB, then requests a presigned PUT for key `documents/{userId}/{uuid}.{ext}`. Browser uploads straight to S3 over that URL. Row saved in documents.
- Download: handler checks the row's user_id matches the session, then presigns a short-lived GET.
- Bucket stays private. No public ACL anywhere. Deletion allowed only on the owner's rows.

## Auth flow

- Signup/login pages use the Amplify Gen 3 auth client against our own route handlers.
- Session cookie is checked server-side; lib/auth.ts exposes requireUser() which every private route calls first.
- Onboarding pages redirect anonymous users to login.

## Environment variables

Server-side only, never NEXT_PUBLIC_: DATA_API_URL, DATA_API_TOKEN_REF, S3_BUCKET (from Amplify integration), BEDROCK_* (from Amplify integration), BEDROCK_MODEL_ID, APP_ENV. Amplify integrations inject service values as env vars and access through the environment IAM role; no secrets in code.

## Testing plan

- `npm run build` must pass with zero TS errors at each milestone.
- Vitest units: gap scoring, zod schemas, AI JSON validator, document MIME/size rules.
- Manual checks per phase listed in tasks.md; S3/Bedrock live checks only after AWS approval.

## Deployment design (not executed without approval)

- GitHub repo connected to Amplify Gen 3; `preview` and `production` environments.
- Backend created once via the Amplify CLI in the owner's account, after explicit approval.
- Domain/HTTPS via Amplify domains, after approval.
