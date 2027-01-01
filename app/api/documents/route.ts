import { documentMetaSchema } from "@/lib/validation/schemas";
import { jsonError, requireUserId } from "@/lib/api";

// S3 integration lands only after AWS approval. Until then this route
// refuses uploads so no unsafe local file storage appears by accident.

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  return Response.json({ documents: [], s3Enabled: false });
}

export async function POST(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const parsed = documentMetaSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) return jsonError(400, "Bad request.");

  return jsonError(
    501,
    "Uploads start after the S3 integration is approved and enabled."
  );
}
