import { z } from "zod";
import type { RoadmapStep } from "@/types";
import {
  getProfile,
  listRoadmaps,
  saveRoadmap,
  updateStepStatus,
} from "@/lib/data/store";
import { computeGapsForUser, primaryCareerTitle } from "@/lib/data/gaps";
import { jsonError, requireUserId } from "@/lib/api";

function buildSteps(
  careerTitle: string,
  gaps: {
    name: string;
    status: string;
    currentLevel: number;
    requiredLevel: number;
  }[]
): RoadmapStep[] {
  const kinds: RoadmapStep["kind"][] = [
    "course",
    "project",
    "resource",
    "cert",
  ];
  return gaps.slice(0, 12).flatMap((gap, gapIndex) => {
    const weeks = Math.min(
      24,
      Math.max(1, (gap.requiredLevel - gap.currentLevel) * 2)
    );
    return [
      {
        stepNo: gapIndex * 2 + 1,
        title: `Learn ${gap.name}`,
        kind: kinds[gapIndex % kinds.length],
        status: "todo",
        detail: {
          description: `Reach level ${gap.requiredLevel} in ${gap.name} for ${careerTitle}. It is ${
            gap.status === "missing" ? "new to you" : "below the needed level"
          }.`,
          estimateWeeks: weeks,
        },
      },
      {
        stepNo: gapIndex * 2 + 2,
        title: `Practice ${gap.name}`,
        kind: kinds[(gapIndex + 1) % kinds.length],
        status: "todo",
        detail: {
          description: `Build a small exercise or project that proves ${gap.name}.`,
          estimateWeeks: Math.max(1, Math.round(weeks / 2)),
        },
      },
    ];
  });
}

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const roadmaps = await listRoadmaps(guard.userId);
  const latest = roadmaps[roadmaps.length - 1] ?? null;
  return Response.json({
    roadmap: latest,
    history: roadmaps.map((r) => ({
      id: r.id,
      careerKey: r.careerKey,
      version: r.version,
      source: r.source,
    })),
  });
}

export async function POST() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const profile = await getProfile(guard.userId);
  if (!profile) return jsonError(404, "Finish onboarding first.");

  const result = await computeGapsForUser(guard.userId);
  if (result.gaps.length === 0) {
    return Response.json({ roadmap: null, message: "No gaps found yet." });
  }

  const steps = buildSteps(
    await primaryCareerTitle(profile.careerKeys),
    result.gaps
  );
  const roadmap = await saveRoadmap(guard.userId, {
    careerKey: profile.careerKeys[0],
    // Bedrock generation lands in Phase 5; local planner until then.
    source: "local",
    steps,
  });
  return Response.json({ roadmap });
}

const patchSchema = z.object({
  roadmapId: z.string().min(1),
  stepNo: z.number().int().min(1),
  status: z.enum(["todo", "doing", "done"]),
});

export async function PATCH(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Bad request.");

  const ok = await updateStepStatus(
    guard.userId,
    parsed.data.roadmapId,
    parsed.data.stepNo,
    parsed.data.status
  );
  if (!ok) return jsonError(404, "Step not found.");
  return Response.json({ ok: true });
}
