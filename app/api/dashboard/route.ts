import {
  getProfile,
  listSkills,
  listRoadmaps,
} from "@/lib/data/store";
import { computeGapsForUser } from "@/lib/data/gaps";
import { requireUserId } from "@/lib/api";

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const profile = await getProfile(guard.userId);
  const skills = await listSkills(guard.userId);
  const roadmaps = await listRoadmaps(guard.userId);
  const latest = roadmaps[roadmaps.length - 1] ?? null;

  const gaps = profile
    ? (await computeGapsForUser(guard.userId)).gaps.map((gap) => ({
        name: gap.name,
        status: gap.status,
      }))
    : [];

  const done = latest?.steps.filter((s) => s.status === "done").length ?? 0;
  const total = latest?.steps.length ?? 0;

  return Response.json({
    profile,
    skillCount: skills.length,
    assessedCount: skills.filter((s) => s.assessedLevel !== null).length,
    gaps,
    roadmap: latest
      ? {
          id: latest.id,
          careerKey: latest.careerKey,
          version: latest.version,
          source: latest.source,
          done,
          total,
          percent: total > 0 ? Math.round((done / total) * 100) : 0,
        }
      : null,
  });
}
