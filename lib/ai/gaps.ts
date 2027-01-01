import type { SkillGap, UserSkill, CareerTemplate, SkillLevel } from "@/types";

/**
 * Deterministic gap scoring. Runs before any AI call so the core
 * analysis works without network access and is unit-testable.
 *
 * A skill's effective level is the assessed level when present,
 * otherwise the self-rated level. A required skill is:
 *  - "missing": the student has no entry for it, or effective level 0
 *  - "weak":    effective level below the template's minimum level
 */
export function effectiveLevel(skill: UserSkill): SkillLevel {
  return skill.assessedLevel ?? skill.selfLevel;
}

export function computeGaps(
  userSkills: UserSkill[],
  template: CareerTemplate
): SkillGap[] {
  const byName = new Map(userSkills.map((s) => [s.name.toLowerCase(), s]));

  return template.requiredSkills.flatMap((required) => {
    const owned = byName.get(required.name.toLowerCase());
    const currentLevel: SkillLevel = owned ? effectiveLevel(owned) : 0;

    if (currentLevel >= required.minLevel) return [];

    return [
      {
        name: required.name,
        category: required.category,
        status: owned && currentLevel > 0 ? "weak" : "missing",
        currentLevel,
        requiredLevel: required.minLevel,
      },
    ];
  });
}
