import { getProfile, listSkills, listRoadmaps } from "@/lib/data";
import { computeGapsForUser } from "@/lib/data/gaps";
import { requireUserId } from "@/lib/api";

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const profile   = await getProfile(guard.userId);
  const skills    = await listSkills(guard.userId);
  const roadmaps  = await listRoadmaps(guard.userId);
  const latest    = roadmaps[roadmaps.length - 1] ?? null;

  const gaps = profile
    ? (await computeGapsForUser(guard.userId)).gaps.map((gap) => ({
        name:   gap.name,
        status: gap.status,
      }))
    : [];

  const items = (latest as { items?: { done: boolean }[] } | null)?.items ?? [];
  const done  = items.filter((s: { done: boolean }) => s.done).length;
  const total = items.length;

  return Response.json({
    profile,
    skillCount:    skills.length,
    assessedCount: 0,
    gaps,
    roadmap: latest
      ? {
          id:        (latest as { id: string }).id,
          careerKey: (latest as { careerKey: string }).careerKey,
          source:    (latest as { source: string }).source,
          version:   1,
          done,
          total,
          percent: total > 0 ? Math.round((done / total) * 100) : 0,
        }
      : null,
  });
}
