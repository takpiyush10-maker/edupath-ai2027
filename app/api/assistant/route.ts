import { assistantMessageSchema } from "@/lib/validation/schemas";
import { allow } from "@/lib/ratelimit";
import { computeGapsForUser, primaryCareerTitle } from "@/lib/data/gaps";
import { getProfile } from "@/lib/data";
import { askBedrock, bedrockEnabled } from "@/lib/ai/bedrock";
import { jsonError, requireUserId } from "@/lib/api";

// Assistant: Bedrock answer when the integration is enabled, otherwise a
// deterministic reply from the user's own gap data. Same validation and
// rate limit on both paths.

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

  if (bedrockEnabled()) {
    const profile = await getProfile(guard.userId);
    const careerTitle = profile
      ? await primaryCareerTitle(profile.careerKeys)
      : "their target career";
    const prompt = [
      "You are a friendly career coach for students.",
      "Answer in at most 120 words, plain text, no markdown.",
      `Student gaps: ${JSON.stringify(gaps.slice(0, 8))}.`,
      `Target career: ${careerTitle}.`,
      `Student question: ${parsed.data.message}`,
    ].join("\n");
    const reply = await askBedrock(prompt);
    if (reply) return Response.json({ reply, source: "bedrock" });
  }

  const reply =
    focus.length > 0
      ? `Your top gaps right now: ${focus.join("; ")}. Pick the first one, give it two weeks, and revisit your roadmap after it. Ask me about any of these skills.`
      : `You have no stored gaps yet. Finish onboarding and take the skill quiz, then ask me again.`;

  return Response.json({ reply, source: "local" });
}
