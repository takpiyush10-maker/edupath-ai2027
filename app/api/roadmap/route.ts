import { z } from "zod";
import type { RoadmapStep } from "@/types";
import {
  getProfile,
  listRoadmaps,
  saveRoadmap,
  updateStepStatus,
} from "@/lib/data";
import { computeGapsForUser, primaryCareerTitle } from "@/lib/data/gaps";
import { aiRoadmapSchema } from "@/lib/validation/schemas";
import { askBedrock, bedrockEnabled, extractJson } from "@/lib/ai/bedrock";
import { jsonError, requireUserId } from "@/lib/api";

function buildLocalSteps(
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

function roadmapPrompt(
  careerTitle: string,
  gaps: {
    name: string;
    status: string;
    currentLevel: number;
    requiredLevel: number;
  }[],
  profile: { educationLevel: string; fieldOfStudy: string } | null
): string {
  return [
    "You build personalized learning roadmaps for students.",
    "Return ONLY valid JSON, no prose, no markdown fences.",
    'Shape: {"careerKey": string, "steps": [{"stepNo": number starting at 1, "title": string, "kind": "course"|"project"|"resource"|"cert", "description": string, "resource": optional URL, "estimateWeeks": optional number 1-24}]}.',
    "Use at most 30 steps. Order steps by dependency.",
    "Student profile:",
    JSON.stringify(profile),
    `Target career: ${careerTitle}`,
    "Skill gaps to close:",
    JSON.stringify(gaps),
  ].join("\n");
}

async function buildBedrockSteps(
  careerTitle: string,
  gaps: Parameters<typeof buildLocalSteps>[1],
  profile: { educationLevel: string; fieldOfStudy: string } | null
): Promise<{ steps: RoadmapStep[]; source: "bedrock" | "local" } | null> {
  if (!bedrockEnabled()) return null;
  const reply = await askBedrock(roadmapPrompt(careerTitle, gaps, profile));
  if (!reply) return null;
  const parsedJson = extractJson(reply);
  const validated = aiRoadmapSchema.safeParse(parsedJson);
  if (!validated.success) return null;
  return {
    source: "bedrock",
    steps: validated.data.steps.map((step, index) => ({
      stepNo: step.stepNo || index + 1,
      title: step.title,
      kind: step.kind,
      status: "todo",
      detail: {
        description: step.description,
        resource: step.resource,
        estimateWeeks: step.estimateWeeks,
      },
    })),
  };
}

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const roadmaps = await listRoadmaps(guard.userId);
  const latest = roadmaps[roadmaps.length - 1] ?? null;

  // Normalize Prisma items → frontend RoadmapStep shape
  function normalizeRoadmap(r: typeof latest) {
    if (!r) return null;
    const raw = r as unknown as {
      id: string; careerKey: string; source: string;
      items?: { id: string; title: string; description: string; type: string; done: boolean; order: number }[];
    };
    return {
      id: raw.id,
      careerKey: raw.careerKey,
      source: raw.source,
      version: 1,
      steps: (raw.items ?? []).map((item, i) => ({
        stepNo: item.order + 1 || i + 1,
        itemId: item.id,
        title: item.title,
        kind: item.type ?? "course",
        status: item.done ? "done" : "todo",
        detail: { description: item.description, resource: "", estimateWeeks: undefined },
      })),
    };
  }

  return Response.json({
    roadmap: normalizeRoadmap(latest),
    history: roadmaps.map((r) => {
      const raw = r as unknown as { id: string; careerKey: string; source: string };
      return { id: raw.id, careerKey: raw.careerKey, source: raw.source };
    }),
  });
}

export async function POST() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const profile = await getProfile(guard.userId);
  if (!profile) return jsonError(404, "Finish onboarding first.");

  const { gaps } = await computeGapsForUser(guard.userId);
  if (gaps.length === 0) {
    return Response.json({ roadmap: null, message: "No gaps found yet." });
  }

  const careerTitle = await primaryCareerTitle(profile.careerKeys);
  const ai =
    (await buildBedrockSteps(careerTitle, gaps, {
      educationLevel: profile.educationLevel,
      fieldOfStudy: profile.fieldOfStudy,
    })) ?? null;

  const steps = ai?.steps ?? buildLocalSteps(careerTitle, gaps);
  const stepsForDb = steps.map((s) => ({
    title:       s.title,
    description: s.detail.description,
    type:        s.kind,
    url:         s.detail.resource ?? "",
  }));
  const roadmap = await saveRoadmap(
    guard.userId,
    profile.careerKeys[0],
    ai?.source ?? "local",
    stepsForDb
  );
  return Response.json({ roadmap });
}

const patchSchema = z.object({
  roadmapId: z.string().min(1),
  itemId:    z.string().min(1),
  done:      z.boolean(),
});

export async function PATCH(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Bad request.");

  const ok = await updateStepStatus(
    guard.userId,
    parsed.data.roadmapId,
    parsed.data.itemId,
    parsed.data.done
  );
  if (!ok) return jsonError(404, "Step not found.");
  return Response.json({ ok: true });
}
