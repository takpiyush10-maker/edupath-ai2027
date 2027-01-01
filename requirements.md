# EduPath AI - Requirements

## What this app is

EduPath AI helps students see the skills they have, find the skills they miss for a target career, and get a personal learning plan made by AI.

## Users

- Students (the only user type for now).
- Future: mentors and admins. The design must allow them without a rewrite.

## Functional requirements

1. A student can create an account and log in.
2. A student can enter their education background.
3. A student can pick one or more target careers.
4. A student can add current technical and non-technical skills, each with a self-rated level.
5. A student can take a skill assessment (multiple-choice questions per skill).
6. The app computes the gap between the student's skills and the target career's required skills.
7. The app asks Amazon Bedrock (server-side only) to generate a personalized learning roadmap from that gap.
8. Each roadmap step can carry recommended courses, projects, resources, and certifications.
9. A student can mark roadmap steps as in-progress or done, and see progress.
10. A student can update skills and regenerate a roadmap; old roadmaps stay stored.
11. A student can chat with an AI career assistant about career questions.
12. A student can upload resumes and certificates (PDF/PNG/JPG, max 10 MB) and see their own documents only.

## Non-functional requirements

- Security
  - No AWS keys, Bedrock keys, or secrets in frontend code or in Git.
  - No direct Bedrock calls from the browser. All AI calls run in Next.js server code.
  - Every server input is validated with zod before use.
  - Every mutating route checks the signed-in user and only reads/writes that user's rows.
  - AI answers are parsed against a strict JSON schema before saving or showing.
  - Per-user rate limits on AI endpoints.
  - Least-privilege access through the Amplify environment IAM role only.
- Platform
  - AWS Amplify Gen 3 only. No Gen 1, no Gen 2 patterns or packages.
  - Amplify Gen 3 managed auth (Better Auth based). Not Cognito. See design.md for the reason.
  - Managed Postgres backend with SQL migrations and the PostgREST-style Data API.
  - S3 integration for documents. Private objects, per-user prefixes, presigned upload and download.
  - Bedrock integration, Converse API, Claude model, region decided at backend setup.
- Quality
  - TypeScript strict, zero build errors before any deploy.
  - Mobile-friendly, keyboard accessible, visible focus states, sensible contrast.
  - Deterministic gap scoring that works without AI; AI only enriches the plan.

## Constraints and approvals

- No deploy, no AWS resource creation, and no public URL without the owner's explicit written approval in chat.
- Local dev, local builds, tests, docs, and Git work need no approval.

## Out of scope for v1

- Payments, teams, mentor dashboards, mobile apps, offline mode.
