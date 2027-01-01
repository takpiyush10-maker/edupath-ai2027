// DEV data layer. In-memory, resets on restart, single process only.
// The Amplify Gen 3 Data API adapter implements the same function
// signatures (see lib/data/queries.ts) after backend approval.
// Nothing here talks to AWS.

import type {
  CareerTemplate,
  RoadmapStep,
  SkillLevel,
} from "@/types";
import type { ProfileInput, SkillInput } from "@/lib/validation/schemas";

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  salt: string;
  passwordHash: string;
}

export interface StoredProfile extends ProfileInput {
  careerKeys: string[];
}

export interface StoredSkill {
  name: string;
  category: "technical" | "soft";
  selfLevel: SkillLevel;
  assessedLevel: SkillLevel | null;
}

export interface StoredRoadmap {
  id: string;
  careerKey: string;
  version: number;
  source: "local" | "bedrock";
  steps: RoadmapStep[];
}

const users = new Map<string, StoredUser>();
const profiles = new Map<string, StoredProfile>();
const skills = new Map<string, StoredSkill[]>();
const roadmaps = new Map<string, StoredRoadmap[]>();

let idCounter = 0;
const nextId = () => `id_${++idCounter}`;

// ---- career templates (seed data) ----

const templates: CareerTemplate[] = [
  {
    careerKey: "frontend_developer",
    title: "Frontend Developer",
    requiredSkills: [
      { name: "JavaScript", category: "technical", minLevel: 4, why: "Core language of the web." },
      { name: "Git", category: "technical", minLevel: 3, why: "Every team uses version control." },
      { name: "Problem Solving", category: "soft", minLevel: 3, why: "Bugs need clear thinking." },
      { name: "Communication", category: "soft", minLevel: 3, why: "You explain choices to the team." },
    ],
  },
  {
    careerKey: "data_analyst",
    title: "Data Analyst",
    requiredSkills: [
      { name: "SQL", category: "technical", minLevel: 4, why: "Analysts live in queries." },
      { name: "Python", category: "technical", minLevel: 3, why: "Used for cleaning and charts." },
      { name: "Data Analysis", category: "technical", minLevel: 4, why: "The job itself." },
      { name: "Teamwork", category: "soft", minLevel: 3, why: "Findings go to others." },
    ],
  },
  {
    careerKey: "backend_developer",
    title: "Backend Developer",
    requiredSkills: [
      { name: "Python", category: "technical", minLevel: 4, why: "Servers and scripts." },
      { name: "SQL", category: "technical", minLevel: 4, why: "Data lives in databases." },
      { name: "Git", category: "technical", minLevel: 3, why: "Version control daily." },
      { name: "Time Management", category: "soft", minLevel: 3, why: "Deadlines matter." },
    ],
  },
];

export async function listTemplates(): Promise<CareerTemplate[]> {
  return templates;
}

export async function getTemplate(
  careerKey: string
): Promise<CareerTemplate | null> {
  return templates.find((t) => t.careerKey === careerKey) ?? null;
}

// ---- users ----

export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  for (const user of users.values()) {
    if (user.email === email.toLowerCase()) return user;
  }
  return null;
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  return users.get(id) ?? null;
}

export async function createUser(input: {
  email: string;
  name: string;
  salt: string;
  passwordHash: string;
}): Promise<StoredUser> {
  const user: StoredUser = {
    id: nextId(),
    email: input.email.toLowerCase(),
    name: input.name,
    salt: input.salt,
    passwordHash: input.passwordHash,
  };
  users.set(user.id, user);
  return user;
}

// ---- profile ----

export async function getProfile(
  userId: string
): Promise<StoredProfile | null> {
  return profiles.get(userId) ?? null;
}

export async function saveProfile(
  userId: string,
  profile: StoredProfile
): Promise<void> {
  profiles.set(userId, profile);
}

// ---- skills ----

export async function listSkills(userId: string): Promise<StoredSkill[]> {
  return skills.get(userId) ?? [];
}

export async function replaceSkills(
  userId: string,
  input: SkillInput[]
): Promise<void> {
  skills.set(
    userId,
    input.map((skill) => ({
      name: skill.name,
      category: skill.category,
      selfLevel: skill.selfLevel,
      assessedLevel: null,
    }))
  );
}

export async function setAssessedLevels(
  userId: string,
  levels: Record<string, SkillLevel>
): Promise<void> {
  const current = skills.get(userId);
  if (!current) return;
  for (const skill of current) {
    const level = levels[skill.name.toLowerCase()];
    if (typeof level === "number") skill.assessedLevel = level;
  }
}

// ---- roadmaps ----

export async function listRoadmaps(
  userId: string
): Promise<StoredRoadmap[]> {
  return roadmaps.get(userId) ?? [];
}

export async function saveRoadmap(
  userId: string,
  input: { careerKey: string; source: "local" | "bedrock"; steps: RoadmapStep[] }
): Promise<StoredRoadmap> {
  const existing = roadmaps.get(userId) ?? [];
  const version =
    existing
      .filter((r) => r.careerKey === input.careerKey)
      .reduce((max, r) => Math.max(max, r.version), 0) + 1;
  const roadmap: StoredRoadmap = {
    id: nextId(),
    careerKey: input.careerKey,
    version,
    source: input.source,
    steps: input.steps,
  };
  existing.push(roadmap);
  roadmaps.set(userId, existing);
  return roadmap;
}

export async function updateStepStatus(
  userId: string,
  roadmapId: string,
  stepNo: number,
  status: RoadmapStep["status"]
): Promise<boolean> {
  const roadmap = (roadmaps.get(userId) ?? []).find(
    (r) => r.id === roadmapId
  );
  if (!roadmap) return false;
  const step = roadmap.steps.find((s) => s.stepNo === stepNo);
  if (!step) return false;
  step.status = status;
  return true;
}
