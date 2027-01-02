# EduPath AI — Error Report
Generated: 2027-01-02

Build: `npm run build` exits 0 (all 26 routes compile).  
TypeScript (`npx tsc --noEmit`): **1 error** (see #1).

---

## Errors

### 1. Syntax error — duplicate closing brace in roadmap route
**File:** `app/api/roadmap/route.ts`, lines 147–149  
**What breaks:** `npx tsc --noEmit` reports `TS1128: Declaration or statement expected` at line 149. The GET handler's closing `}` appears twice — lines 147–148 close the function correctly, then lines 149–150 repeat `});` and `}` as stray tokens outside any function.  
**Why:** An earlier edit pasted the closing of the `history` map callback a second time, leaving two orphan tokens after the GET export. The Next.js Turbopack compiler skips strict TS checking during `next build`, so the build passes, but standard `tsc` and any strict tooling rejects it.

---

### 2. PATCH /api/roadmap — complete shape mismatch between frontend and backend
**Files:** `app/dashboard/roadmap/page.tsx` (line ~57) and `app/api/roadmap/route.ts` (lines 185–205)  
**What breaks:** Clicking "Mark as doing/done" on a roadmap step always returns HTTP 400 — the step status never changes.  
**Why:** The frontend `advance()` function sends:
```json
{ "roadmapId": "...", "stepNo": 1, "status": "doing" }
```
The backend `patchSchema` expects:
```json
{ "roadmapId": "...", "itemId": "...", "done": true }
```
`stepNo` and `status` are the wrong field names; the backend requires `itemId` (the DB row ID) and a boolean `done`, not a status string. The `zod` parse fails every time.

---

### 3. roadmap GET response missing `itemId` — PATCH can never succeed even if #2 is fixed
**File:** `app/api/roadmap/route.ts`, `normalizeRoadmap()` function  
**What breaks:** Even after fixing the shape mismatch in #2, the frontend would have no `itemId` to send, because `RoadmapStep` (defined in `types/index.ts`) has no `itemId` field. `normalizeRoadmap` does set `itemId: item.id` on the object it returns, but that extra property is invisible to TypeScript and is not in the type the frontend uses. The roadmap page iterates `step.stepNo` to identify a step — there is no way to pass an `itemId` to PATCH.

---

### 4. Dashboard page — `roadmap.version` is always undefined at runtime
**Files:** `app/dashboard/page.tsx` (line ~14) and `app/api/dashboard/route.ts`  
**What breaks:** The dashboard card renders `Roadmap v{summary.roadmap.version}` but the `/api/dashboard` response does not include a `version` field — it only returns `{ id, careerKey, source, done, total, percent }`. At runtime `summary.roadmap.version` is `undefined`, so the UI shows `Roadmap vundefined`.

---

### 5. History items missing `version` — roadmap history list renders broken
**Files:** `app/dashboard/roadmap/page.tsx` (interface `RoadmapData`, line ~8) and `app/api/roadmap/route.ts` (GET `history` array)  
**What breaks:** The frontend declares `history: { id: string; version: number; source: string }[]`. The API returns history items as `{ id, careerKey, source }` — no `version`. The Prisma `Roadmap` model has no `version` column at all, so this field will always be `undefined` in the history list.

---

### 6. `lib/backend.ts` — dead file that imports non-existent packages
**File:** `lib/backend.ts`  
**What breaks:** This file imports `@aws-amplifygen3/backend-client-js` and `@aws-amplifygen3/auth-js/server`. Both packages exist in `node_modules` (installed as stubs, `^1.0.0`) but are fictional package names — they are not published on npm. If `node_modules` is ever cleaned and reinstalled from scratch (which Vercel does on every deploy), `npm install` will fail, blocking the entire deployment.  
**Why:** This file was meant to be deleted as dead code (it even has `export {}` in the sibling `lib/data/backend.ts` stub), but the original `lib/backend.ts` with the fake imports was never removed.

---

### 7. `.env.local` — `PRISMA_DATABASE_URL` is duplicated
**File:** `.env.local`  
**What breaks:** `PRISMA_DATABASE_URL` appears on two lines with identical values. While Node's dotenv library uses the first occurrence and silently ignores the second, this is a configuration error. If the two values ever diverge (e.g. during a key rotation), one will be silently ignored, causing confusing connection failures.

---

### 8. Rate limiter is per-process — has no effect on Vercel
**File:** `lib/ratelimit.ts`  
**What breaks:** The assistant route (`app/api/assistant/route.ts`) calls `allow()` to enforce 10 messages per 60 seconds. The implementation stores counters in a module-level `Map`. Vercel runs each API route in an isolated serverless function with its own process. Every cold start gets a fresh empty `Map`, so the rate limit resets on every new Lambda invocation. Under concurrent load, a user can send unlimited requests.

---

### 9. Session cookie missing `secure: true` in production
**File:** `app/api/auth/route.ts`, lines ~34 and ~44  
**What breaks:** Both the signup and login paths set the session cookie with `httpOnly: true, sameSite: "lax", path: "/"` but omit `secure: true`. On the Vercel HTTPS deployment the browser will still accept the cookie, but any accidental HTTP request (a redirect, a mixed-content link) can expose the session ID. The cookie should be marked `secure` unconditionally or at least when `NODE_ENV === "production"`.

---

### 10. `onboarding/profile` page — saves profile with empty `careerKeys: []`
**Files:** `app/onboarding/profile/page.tsx` and `app/api/profile/route.ts`  
**What breaks:** On first signup the profile page fires a PUT to `/api/profile` with `careers: { careerKeys: [] }`. The `careerSchema` defines `careerKeys` as `z.array(...).max(3)` with no `.min(1)`, so this passes validation. The profile is saved with `careerKeys = []`. The subsequent career-selection page then re-fetches the profile and correctly pre-populates nothing, so the flow itself does not hard-break. However, if a user navigates back to `/onboarding/profile` and hits "Save and continue" without changing anything, their previously chosen careers are wiped because `careerKeys` is re-read from the form and the profile page initialises `careerKeys` state from `body.profile.careerKeys ?? []` — but the state is never updated from the form. The saved careerKeys will always revert to whatever they were when the profile page loaded.

---

### 11. `assessmentAnswerSchema` allows `choiceIndex` 0–9, quiz only has 0–3
**File:** `lib/validation/schemas.ts` (line ~30) vs `app/api/assessment/route.ts`  
**What breaks:** The assessment POST schema sets `choiceIndex: z.number().int().min(0).max(9)`. The quiz generator always creates exactly 4 options (indices 0–3). An index of 4–9 passes validation but will never equal `question.correctIndex` (which is always 0–3), silently marking those answers wrong. Not a crash, but a silent scoring error if a client sends out-of-range values.

---

### 12. Prisma `schema.prisma` datasource has no `url` field — `prisma migrate` will fail
**File:** `prisma/schema.prisma`  
**What breaks:**
```prisma
datasource db {
  provider = "postgresql"
}
```
There is no `url` or `directUrl` field. The `prisma.config.ts` sets the URL via the driver-adapter path for query execution, but `prisma migrate deploy` (which Vercel's build step should run to apply migrations) reads the `url` from `schema.prisma` — not from `prisma.config.ts`. Without a `url = env("PRISMA_DATABASE_URL")` line in the datasource, any `prisma migrate` call will error with "P1012: environment variable not found" or similar. This means schema migrations cannot be applied on a fresh Vercel environment.

---

### 13. `RoadmapStep` type has no `itemId` — PATCH step update is unrouteable
**Files:** `types/index.ts` and `app/dashboard/roadmap/page.tsx`  
**What breaks:** The roadmap page calls `advance(step: RoadmapStep)`. To PATCH the correct DB row, it needs to send the DB item ID. The `RoadmapStep` type has no `itemId` field. Even though `normalizeRoadmap()` sets `itemId` on the object, TypeScript does not expose it to callers, and the `advance()` function sends `stepNo` instead — which the backend ignores (see #2). There is no way to patch a specific step until `RoadmapStep` gains an `itemId` and the PATCH shape is aligned.

---

### 14. `documents` page — no redirect on 401
**File:** `app/documents/page.tsx`  
**What breaks:** The page fetches `/api/documents`. If the user is not logged in, the API returns 401. The page handles this by setting `setState({ enabled: false })` and rendering the "uploads closed" empty state — it silently shows the same placeholder as a logged-in user. There is no redirect to `/login`, and no error message tells the user they need to log in. Every other page that hits a protected route redirects to `/login` on 401; this one does not.

---

### 15. `lib/db.ts` — credentials baked into `.env` and `.env.local` committed to repo
**File:** `.env.local` and `.env`  
**What breaks:** Both files contain the live Prisma Postgres connection string including the secret key (`sk_wt4rQUBSyqPrbVnKpTD7_`). If the repository is public (GitHub: `takpiyush10-maker/edupath-ai2027`), the database credentials are exposed to anyone who can read the repo. This is a security issue, not a build error, but it must be rotated and the files must be added to `.gitignore`.

---

## Summary table

| # | Severity | File | Impact |
|---|----------|------|--------|
| 1 | High | `app/api/roadmap/route.ts` | `tsc` fails; stray tokens after GET export |
| 2 | High | `app/dashboard/roadmap/page.tsx` + `app/api/roadmap/route.ts` | PATCH always 400; step status never updates |
| 3 | High | `app/api/roadmap/route.ts` + `types/index.ts` | PATCH has no `itemId` to send even if #2 fixed |
| 4 | Medium | `app/dashboard/page.tsx` + `app/api/dashboard/route.ts` | Dashboard shows `Roadmap vundefined` |
| 5 | Medium | `app/dashboard/roadmap/page.tsx` + `app/api/roadmap/route.ts` | History list `version` always undefined |
| 6 | High | `lib/backend.ts` | `npm install` will fail on a clean deploy (fake npm packages) |
| 7 | Low | `.env.local` | Duplicate env key; silent data loss on rotation |
| 8 | Medium | `lib/ratelimit.ts` + `app/api/assistant/route.ts` | Rate limit non-functional on Vercel |
| 9 | Medium | `app/api/auth/route.ts` | Session cookie not `secure` in production |
| 10 | Medium | `app/onboarding/profile/page.tsx` | Re-saving profile wipes careerKeys |
| 11 | Low | `lib/validation/schemas.ts` | Assessment accepts `choiceIndex` 4–9; silent wrong score |
| 12 | High | `prisma/schema.prisma` | `prisma migrate` fails; no `url` in datasource block |
| 13 | High | `types/index.ts` | `RoadmapStep` has no `itemId`; step PATCH permanently broken |
| 14 | Low | `app/documents/page.tsx` | 401 shows wrong empty state instead of redirecting to login |
| 15 | Critical | `.env.local`, `.env` | Live DB credentials committed to repo |
