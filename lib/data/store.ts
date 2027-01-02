/**
 * Prisma-backed data store.
 * Replaces the old in-memory store — data persists across restarts.
 */
import { db } from "@/lib/db";
import { createHash, randomBytes } from "node:crypto";

// ── Users ──────────────────────────────────────────────────────────────────

export async function findUserByEmail(email: string) {
  return db.user.findUnique({ where: { email } });
}

export async function findUserById(id: string) {
  return db.user.findUnique({ where: { id } });
}

export async function createUser({
  email,
  password,
}: {
  email: string;
  name?: string;
  password?: string;
  salt?: string;
  passwordHash?: string;
}) {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256")
    .update(`${salt}:${password ?? ""}`)
    .digest("hex");
  return db.user.create({
    data: { email, password: `${salt}:${hash}` },
  });
}

export async function verifyPassword(userId: string, password: string): Promise<boolean> {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return false;
  const [salt, hash] = user.password.split(":");
  const check = createHash("sha256").update(`${salt}:${password}`).digest("hex");
  return check === hash;
}

// ── Profile ────────────────────────────────────────────────────────────────

export async function getProfile(userId: string) {
  return db.profile.findUnique({ where: { userId } });
}

export async function saveProfile(
  userId: string,
  data: {
    educationLevel?: string;
    fieldOfStudy?: string;
    bio?: string;
    careerKeys?: string[];
  }
) {
  return db.profile.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data },
  });
}

// ── Skills ─────────────────────────────────────────────────────────────────

export async function getSkills(userId: string) {
  return db.userSkill.findMany({ where: { userId } });
}

export async function saveSkills(
  userId: string,
  skills: { skillKey: string; level: number }[]
) {
  await db.userSkill.deleteMany({ where: { userId } });
  if (skills.length === 0) return;
  await db.userSkill.createMany({
    data: skills.map((s) => ({ userId, skillKey: s.skillKey, level: s.level })),
  });
}

// ── Assessment ─────────────────────────────────────────────────────────────

export async function getAssessment(userId: string) {
  return db.assessment.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function saveAssessment(
  userId: string,
  answers: Record<string, unknown>,
  score: number
) {
  return db.assessment.create({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: { userId, answers: answers as any, score },
  });
}

// ── Roadmap ────────────────────────────────────────────────────────────────

export async function getRoadmap(userId: string) {
  return db.roadmap.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: { orderBy: { order: "asc" } } },
  });
}

export async function saveRoadmap(
  userId: string,
  careerKey: string,
  source: string,
  steps: { title: string; description: string; type: string; url: string }[]
) {
  return db.roadmap.create({
    data: {
      userId,
      careerKey,
      source,
      items: {
        create: steps.map((s, i) => ({ ...s, order: i })),
      },
    },
    include: { items: true },
  });
}

export async function markRoadmapItemDone(itemId: string, done: boolean) {
  return db.roadmapItem.update({ where: { id: itemId }, data: { done } });
}

// ── Career templates ───────────────────────────────────────────────────────

export async function getCareerTemplates() {
  const rows = await db.careerTemplate.findMany();
  if (rows.length > 0) return rows;
  // Seed default templates on first call
  const defaults = [
    { key: "frontend", title: "Frontend Developer",    skills: ["html","css","javascript","react","typescript","git"] },
    { key: "backend",  title: "Backend Developer",     skills: ["python","nodejs","databases","apis","git","docker"] },
    { key: "data",     title: "Data Scientist",        skills: ["python","statistics","ml","pandas","sql","visualization"] },
    { key: "mobile",   title: "Mobile Developer",      skills: ["react-native","swift","kotlin","apis","git"] },
    { key: "devops",   title: "DevOps Engineer",       skills: ["linux","docker","kubernetes","ci-cd","aws","terraform"] },
    { key: "design",   title: "UI/UX Designer",        skills: ["figma","design-systems","user-research","prototyping","css"] },
  ];
  await db.careerTemplate.createMany({ data: defaults });
  return db.careerTemplate.findMany();
}

// ── Documents ──────────────────────────────────────────────────────────────

export async function getDocuments(userId: string) {
  return db.document.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
}

export async function createDocument(
  userId: string,
  doc: { name: string; s3Key: string; type: string; size: number }
) {
  return db.document.create({ data: { userId, ...doc } });
}

export async function deleteDocument(id: string, userId: string) {
  return db.document.deleteMany({ where: { id, userId } });
}

// ── Legacy aliases (used by existing route files) ─────────────────────────

export const listSkills = getSkills;
export const replaceSkills = saveSkills;
export const listTemplates = getCareerTemplates;
export const listRoadmaps = async (userId: string) => {
  const r = await getRoadmap(userId);
  return r ? [r] : [];
};

export async function getTemplate(key: string): Promise<import("@/types").CareerTemplate | null> {
  const templates = await getCareerTemplates();
  const t = templates.find((x: { key: string }) => x.key === key);
  if (!t) return null;
  return {
    careerKey: t.key,
    title: t.title,
    requiredSkills: t.skills.map((name: string) => ({
      name,
      category: "technical" as const,
      minLevel: 3 as import("@/types").SkillLevel,
      why: `Required for ${t.title}`,
    })),
  };
}

export async function setAssessedLevels(
  userId: string,
  levels: Record<string, number>
) {
  const existing = await getSkills(userId);
  const updated = existing.map((s: { skillKey: string; level: number }) => ({
    skillKey: s.skillKey,
    level: levels[s.skillKey.toLowerCase()] ?? s.level,
  }));
  await saveSkills(userId, updated);
}

export async function updateStepStatus(
  userId: string,
  roadmapId: string,
  itemId: string,
  done: boolean
) {
  const roadmap = await db.roadmap.findFirst({ where: { id: roadmapId, userId } });
  if (!roadmap) return false;
  await markRoadmapItemDone(itemId, done);
  return true;
}

// Types for backward compatibility
export type StoredUser   = { id: string; email: string; password: string; createdAt: Date };
export type StoredSkill  = { skillKey: string; level: number };
export type StoredProfile = {
  educationLevel: string;
  fieldOfStudy: string;
  bio: string;
  careerKeys: string[];
};
export type StoredRoadmap = {
  id: string;
  careerKey: string;
  version: number;
  source: string;
  steps: unknown[];
  items?: unknown[];
};
