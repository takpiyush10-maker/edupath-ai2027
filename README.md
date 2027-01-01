# EduPath AI

AI-powered personalized learning and skill-gap analysis platform for students.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- AWS Amplify Gen 3 (managed hosting, managed Postgres, managed auth, Data API)
- Amazon Bedrock (server-side only) for roadmaps and career chat
- Amazon S3 integration for private document storage
- zod for input validation

Amplify Gen 1 and Gen 2 patterns are not used anywhere.

## Scripts

```bash
npm run dev     # local dev server
npm run build   # production build + TypeScript check
npm run start   # serve the built app
npm run lint    # ESLint
```

## Environment variables (server-side only, never NEXT_PUBLIC_)

| Variable | Source | Purpose |
|---|---|---|
| DATA_API_URL | Amplify backend | Data API endpoint |
| DATA_API_TOKEN_REF | Amplify backend | Data API auth reference |
| S3_BUCKET | Amplify S3 integration | documents bucket |
| BEDROCK_* | Amplify Bedrock integration | region and model access |
| BEDROCK_MODEL_ID | set by us | Claude model id used by Converse calls |

No AWS keys belong in this repo or in frontend code. Access comes from the Amplify environment IAM role.

## Project docs

- `requirements.md` — what the app must do
- `design.md` — architecture, data model, security flows
- `tasks.md` — phase checklist and approval gates

## Deployment (manual approval required)

Cloud resources, deploys, and public URLs are created only after the owner's explicit written approval. See the gated items in `tasks.md`.

## References

- Amplify Gen 3 docs: https://docs.aws.amazon.com/amplify/latest/userguide/
- Amplify framework docs: https://docs.amplify.aws/
- Bedrock docs: https://docs.aws.amazon.com/bedrock/
