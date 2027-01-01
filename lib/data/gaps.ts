import type { SkillGap, UserSkill } from "@/types";
import { computeGaps } from "@/lib/ai/gaps";
import {
  getProfile,
  getTemplate,
  listSkills,
} from "@/lib/data/store";

function mergeGaps(gapLists: SkillGap[][]): SkillGap[] {
  const byName = new Map<string, SkillGap>();
  for (const gap of gapLists.flat()) {
    const key = gap.name.toLowerCase();
    const existing = byName.get(key);
    if (
      !existing ||
      gap.requiredLevel > existing.requiredLevel ||
      (gap.requiredLevel === existing.requiredLevel &&
        gap.status === "missing")
    ) {
      byName.set(key, gap);
    }
  }
  return [...byName.values()];
}

export async function computeGapsForUser(
  userId: string
): Promise<{ profileExists: boolean; gaps: SkillGap[] }> {
  const profile = await getProfile(userId);
  if (!profile) return { profileExists: false, gaps: [] };

  const templates = await Promise.all(
    profile.careerKeys.map((key) => getTemplate(key))
  );
  const skills: UserSkill[] = (await listSkills(userId)).map((s) => ({
    name: s.name,
    category: s.category,
    selfLevel: s.selfLevel,
    assessedLevel: s.assessedLevel,
  }));

  const gaps = mergeGaps(
    templates
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((template) => computeGaps(skills, template))
  );
  return { profileExists: true, gaps };
}

export async function primaryCareerTitle(
  careerKeys: string[]
): Promise<string> {
  for (const key of careerKeys) {
    const template = await getTemplate(key);
    if (template) return template.title;
  }
  return "your career";
}
