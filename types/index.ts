// Shared types for EduPath AI.
// Keep this file free of imports so both client and server code can use it.

export type SkillCategory = "technical" | "soft";

export type SkillLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type RoadmapStepKind = "course" | "project" | "resource" | "cert";

export type RoadmapStepStatus = "todo" | "doing" | "done";

export interface SkillRef {
  name: string;
  category: SkillCategory;
}

export interface RequiredSkill extends SkillRef {
  minLevel: SkillLevel;
  why: string;
}

export interface CareerTemplate {
  careerKey: string;
  title: string;
  requiredSkills: RequiredSkill[];
}

export interface UserSkill extends SkillRef {
  selfLevel: SkillLevel;
  assessedLevel: SkillLevel | null;
}

export interface SkillGap {
  name: string;
  category: SkillCategory;
  status: "missing" | "weak";
  currentLevel: SkillLevel;
  requiredLevel: SkillLevel;
}

export interface RoadmapStep {
  stepNo: number;
  itemId?: string;
  title: string;
  kind: RoadmapStepKind;
  status: RoadmapStepStatus;
  detail: {
    description: string;
    resource?: string;
    estimateWeeks?: number;
  };
}

export interface Roadmap {
  careerKey: string;
  version: number;
  steps: RoadmapStep[];
}
