import { describe, expect, it } from "vitest";
import { computeGaps, effectiveLevel } from "@/lib/ai/gaps";
import type { CareerTemplate, UserSkill } from "@/types";

const template: CareerTemplate = {
  careerKey: "test_career",
  title: "Test Career",
  requiredSkills: [
    { name: "SQL", category: "technical", minLevel: 4, why: "" },
    { name: "Communication", category: "soft", minLevel: 3, why: "" },
  ],
};

const skills: UserSkill[] = [
  {
    name: "SQL",
    category: "technical",
    selfLevel: 2,
    assessedLevel: 3,
  },
  {
    name: "Communication",
    category: "soft",
    selfLevel: 4,
    assessedLevel: null,
  },
];

describe("effectiveLevel", () => {
  it("prefers the assessed level", () => {
    expect(effectiveLevel(skills[0])).toBe(3);
  });

  it("falls back to the self level", () => {
    expect(effectiveLevel(skills[1])).toBe(4);
  });
});

describe("computeGaps", () => {
  it("marks below-minimum skills weak", () => {
    const gaps = computeGaps(skills, template);
    const sql = gaps.find((gap) => gap.name === "SQL");
    expect(sql?.status).toBe("weak");
    expect(sql?.currentLevel).toBe(3);
    expect(sql?.requiredLevel).toBe(4);
  });

  it("drops satisfied skills", () => {
    const gaps = computeGaps(skills, template);
    expect(gaps.find((gap) => gap.name === "Communication")).toBeUndefined();
  });

  it("marks absent skills missing", () => {
    const gaps = computeGaps([], template);
    expect(gaps).toHaveLength(2);
    expect(gaps.every((gap) => gap.status === "missing")).toBe(true);
  });
});
