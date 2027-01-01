import { assistantMessageSchema } from "@/lib/validation/schemas";
import { allow } from "@/lib/ratelimit";
import { computeGapsForUser } from "@/lib/data/gaps";
import { jsonError, requireUserId } from "@/lib/api";

// DEV assistant: deterministic answer from the user's own gap data.
// Phase 5 replaces the reply body with a Bedrock Converse call that
// uses the same validated input and the same rate limit.

export async function POST(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const parsed = assistantMessageSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) return jsonError(400, "Message is missing or too long.");

  if (!allow(`${guard.userId}:assistant`, 10, 60_000)) {
    return jsonError(429, "Too many messages. Try again in a minute.");
  }

  const { gaps } = await computeGapsForUser(guard.userId);
  const focus = gaps
    .slice(0, 3)
    .map(
      (gap) =>
        `${gap.name} (${gap.status}, needs level ${gap.requiredLevel})`
    );

  const reply =
    focus.length > 0
      ? `Your top gaps right now: ${focus.join("; ")}. Pick the first one, give it two weeks, and revisit your roadmap after it. Ask me about any of these skills.`
      : `You have no stored gaps yet. Finish onboarding and take the skill quiz, then ask me again.`;

  return Response.json({ reply, source: "local" });
}
