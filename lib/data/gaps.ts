import type { SkillGap } from "@/types";
import { computeGaps } from "@/lib/ai/gaps";
import { getProfile, getSkills, getTemplate } from "@/lib/data";

type CareerTemplate = NonNullable<Awaited<ReturnType<typeof getTemplate>>>;

export async function computeGapsForUser(
  userId: string
): Promise<{ profileExists: boolean; gaps: SkillGap[] }> {
  const profile = await getProfile(userId);
  if (!profile) return { profileExists: false, gaps: [] };

  const templates = (
    await Promise.all(profile.careerKeys.map((key: string) => getTemplate(key)))
  ).filter((t): t is CareerTemplate => Boolean(t));

  const userSkills = await getSkills(userId);
  const skills = userSkills.map((s: { skillKey: string; level: number }) => ({
    name:          s.skillKey,
    category:      "technical" as const,
    selfLevel:     s.level as 0 | 1 | 2 | 3 | 4 | 5,
    assessedLevel: null as null | (0 | 1 | 2 | 3 | 4 | 5),
  }));

  const allGaps = templates.flatMap((template: CareerTemplate) =>
    computeGaps(skills, template)
  );

  const byName = new Map<string, SkillGap>();
  for (const gap of allGaps) {
    const key = gap.name.toLowerCase();
    const existing = byName.get(key);
    if (!existing || gap.requiredLevel > existing.requiredLevel) {
      byName.set(key, gap);
    }
  }

  return { profileExists: true, gaps: [...byName.values()] };
}

export async function primaryCareerTitle(careerKeys: string[]): Promise<string> {
  for (const key of careerKeys) {
    const template = await getTemplate(key);
    if (template) return template.title;
  }
  return "your career";
}
