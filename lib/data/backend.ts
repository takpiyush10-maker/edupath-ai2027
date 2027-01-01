// Amplify Gen 3 Data API adapter. Same function shapes as the dev store
// in lib/data/store.ts, so routes never know which one serves them.
// Runs with a service_role client, so every query filters by user_id.

import type {
  CareerTemplate,
  RoadmapStep,
  SkillLevel,
} from "@/types";
import type { StoredProfile, StoredRoadmap, StoredSkill } from "@/lib/data/store";
import type { SkillInput } from "@/lib/validation/schemas";
import type { StoredUser } from "@/lib/data/store";
import { serverDb } from "@/lib/backend";

interface TemplateRow {
  career_key: string;
  title: string;
  required_skills: RequiredSkillRow[];
}

interface RequiredSkillRow {
  name: string;
  category: "technical" | "soft";
  minLevel: number;
  why: string;
}

function mapTemplate(row: TemplateRow): CareerTemplate {
  return {
    careerKey: row.career_key,
    title: row.title,
    requiredSkills: (row.required_skills ?? []).map((skill) => ({
      name: skill.name,
      category: skill.category,
      minLevel: skill.minLevel as SkillLevel,
      why: skill.why,
    })),
  };
}

export async function listTemplates(): Promise<CareerTemplate[]> {
  const { data } = await serverDb()
    .from("career_templates")
    .select("career_key,title,required_skills");
  return (data ?? []).map((row: unknown) =>
    mapTemplate(row as TemplateRow)
  );
}

export async function getTemplate(
  careerKey: string
): Promise<CareerTemplate | null> {
  const { data } = await serverDb()
    .from("career_templates")
    .select("career_key,title,required_skills")
    .eq("career_key", careerKey)
    .maybeSingle();
  return data ? mapTemplate(data as unknown as TemplateRow) : null;
}

// ---- profile ----

export async function getProfile(
  userId: string
): Promise<StoredProfile | null> {
  const { data } = await serverDb()
    .from("profiles")
    .select("education_level,field_of_study,target_careers")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as {
    education_level: string;
    field_of_study: string;
    target_careers: string[];
  };
  return {
    educationLevel: row.education_level as StoredProfile["educationLevel"],
    fieldOfStudy: row.field_of_study,
    careerKeys: row.target_careers ?? [],
  };
}

export async function saveProfile(
  userId: string,
  profile: StoredProfile
): Promise<void> {
  await serverDb().from("profiles").upsert(
    {
      user_id: userId,
      education_level: profile.educationLevel,
      field_of_study: profile.fieldOfStudy,
      target_careers: profile.careerKeys,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
}

// ---- skills ----

export async function listSkills(userId: string): Promise<StoredSkill[]> {
  const { data } = await serverDb()
    .from("skills")
    .select("name,category,self_level,assessed_level")
    .eq("user_id", userId);
  return (data ?? []).map((row: unknown) => {
    const r = row as {
      name: string;
      category: "technical" | "soft";
      self_level: number;
      assessed_level: number | null;
    };
    return {
      name: r.name,
      category: r.category,
      selfLevel: r.self_level as SkillLevel,
      assessedLevel: (r.assessed_level ?? null) as SkillLevel | null,
    };
  });
}

export async function replaceSkills(
  userId: string,
  skills: SkillInput[]
): Promise<void> {
  const db = serverDb();
  await db.from("skills").delete().eq("user_id", userId);
  if (skills.length === 0) return;
  await db.from("skills").insert(
    skills.map((skill) => ({
      user_id: userId,
      name: skill.name,
      category: skill.category,
      self_level: skill.selfLevel,
      assessed_level: null,
    }))
  );
}

export async function setAssessedLevels(
  userId: string,
  levels: Record<string, SkillLevel>
): Promise<void> {
  const db = serverDb();
  for (const skill of await listSkills(userId)) {
    const level = levels[skill.name.toLowerCase()];
    if (typeof level !== "number") continue;
    await db
      .from("skills")
      .update({ assessed_level: level })
      .eq("user_id", userId)
      .eq("name", skill.name);
  }
}

// ---- roadmaps ----

interface RoadmapRow {
  id: string;
  career_key: string;
  version: number;
  model: string;
  plan: { steps: RoadmapStep[] };
}

function mapRoadmap(row: RoadmapRow): StoredRoadmap {
  return {
    id: row.id,
    careerKey: row.career_key,
    version: row.version,
    source: row.model === "bedrock" ? "bedrock" : "local",
    steps: row.plan?.steps ?? [],
  };
}

export async function listRoadmaps(
  userId: string
): Promise<StoredRoadmap[]> {
  const { data } = await serverDb()
    .from("roadmaps")
    .select("id,career_key,version,model,plan")
    .eq("user_id", userId)
    .order("version", { ascending: true });
  return (data ?? []).map((row: unknown) =>
    mapRoadmap(row as RoadmapRow)
  );
}

export async function saveRoadmap(
  userId: string,
  input: { careerKey: string; source: "local" | "bedrock"; steps: RoadmapStep[] }
): Promise<StoredRoadmap> {
  const existing = await listRoadmaps(userId);
  const version =
    existing
      .filter((r) => r.careerKey === input.careerKey)
      .reduce((max, r) => Math.max(max, r.version), 0) + 1;

  const { data } = await serverDb()
    .from("roadmaps")
    .insert({
      user_id: userId,
      career_key: input.careerKey,
      version,
      model: input.source,
      plan: { steps: input.steps },
    })
    .select("id,career_key,version,model,plan")
    .single();
  return mapRoadmap(data as unknown as RoadmapRow);
}

export async function updateStepStatus(
  userId: string,
  roadmapId: string,
  stepNo: number,
  status: RoadmapStep["status"]
): Promise<boolean> {
  const db = serverDb();
  const { data } = await db
    .from("roadmaps")
    .select("id,career_key,version,model,plan")
    .eq("user_id", userId)
    .eq("id", roadmapId)
    .maybeSingle();
  if (!data) return false;
  const roadmap = mapRoadmap(data as unknown as RoadmapRow);
  const step = roadmap.steps.find((s) => s.stepNo === stepNo);
  if (!step) return false;
  step.status = status;
  await db
    .from("roadmaps")
    .update({ plan: { steps: roadmap.steps } })
    .eq("user_id", userId)
    .eq("id", roadmapId);
  return true;
}

// ---- auth shims (the backend owns users; nothing to store here) ----

export async function findUserByEmail(): Promise<StoredUser | null> {
  return null;
}

export async function findUserById(): Promise<StoredUser | null> {
  return null;
}

export async function createUser(): Promise<StoredUser> {
  throw new Error("User records live in the Amplify backend.");
}
