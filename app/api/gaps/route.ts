import { computeGapsForUser } from "@/lib/data/gaps";
import { jsonError, requireUserId } from "@/lib/api";

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const result = await computeGapsForUser(guard.userId);
  if (!result.profileExists) {
    return jsonError(404, "Finish onboarding first.");
  }
  return Response.json({ gaps: result.gaps });
}
