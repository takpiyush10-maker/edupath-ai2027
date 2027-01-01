import { z } from "zod";
import { assessmentAnswerSchema } from "@/lib/validation/schemas";
import { listSkills, setAssessedLevels } from "@/lib/data/store";
import { jsonError, requireUserId } from "@/lib/api";
import type { SkillLevel } from "@/types";

// Placeholder quiz generator: deterministic per skill, dev-only.
// The real item bank arrives with the backend migrations.

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

const DISTRACTORS = [
  "Heard the name once.",
  "Can copy it without understanding.",
  "Cannot explain what it is for.",
];
const CORRECT = "Can explain it and use it in a real task.";

function questionsFor(skillName: string): QuizQuestion[] {
  const seed = [...skillName].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return [0, 1, 2].map((q) => {
    const correctIndex = (seed + q) % 4;
    const options = [...DISTRACTORS];
    options.splice(correctIndex, 0, CORRECT);
    return {
      id: `${skillName}:${q}`,
      prompt: `Which answer shows real skill in ${skillName}?`,
      options,
      correctIndex,
    };
  });
}

function buildQuiz(skillNames: string[]) {
  return skillNames.flatMap((name) =>
    questionsFor(name).map((question) => ({ skillName: name, question }))
  );
}

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const skills = await listSkills(guard.userId);
  const quizSkills = skills
    .filter((s) => s.category === "technical")
    .slice(0, 6)
    .map((s) => s.name);

  const quiz = buildQuiz(quizSkills);
  return Response.json({
    questions: quiz.map((item) => ({
      skillName: item.skillName,
      id: item.question.id,
      prompt: item.question.prompt,
      options: item.question.options,
    })),
  });
}

const submitSchema = z.object({
  answers: z.array(assessmentAnswerSchema).min(1).max(200),
});

export async function POST(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const parsed = submitSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) return jsonError(400, "Bad request.");

  const skills = await listSkills(guard.userId);
  const quizSkills = skills
    .filter((s) => s.category === "technical")
    .slice(0, 6)
    .map((s) => s.name);
  const bank = new Map(
    buildQuiz(quizSkills).map((item) => [item.question.id, item.question])
  );

  const correct: Record<string, number> = {};
  const totals: Record<string, number> = {};
  for (const answer of parsed.data.answers) {
    const question = bank.get(answer.questionId);
    if (!question || !question.id.startsWith(`${answer.skillName}:`)) {
      return jsonError(400, "Unknown question.");
    }
    totals[answer.skillName] = (totals[answer.skillName] ?? 0) + 1;
    if (answer.choiceIndex === question.correctIndex) {
      correct[answer.skillName] = (correct[answer.skillName] ?? 0) + 1;
    }
  }

  const levels: Record<string, SkillLevel> = {};
  for (const name of Object.keys(totals)) {
    const ratio = (correct[name] ?? 0) / totals[name];
    levels[name.toLowerCase()] = Math.max(
      0,
      Math.min(5, Math.round(ratio * 5))
    ) as SkillLevel;
  }

  await setAssessedLevels(guard.userId, levels);
  return Response.json({ ok: true, levels });
}
