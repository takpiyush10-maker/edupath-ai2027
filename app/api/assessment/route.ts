import { z } from "zod";
import { listSkills, setAssessedLevels } from "@/lib/data";
import { jsonError, requireUserId } from "@/lib/api";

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

function questionsFor(skillKey: string): QuizQuestion[] {
  const seed = [...skillKey].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return [0, 1, 2].map((q) => {
    const correctIndex = (seed + q) % 4;
    const options = [...DISTRACTORS];
    options.splice(correctIndex, 0, CORRECT);
    return {
      id: `${skillKey}:${q}`,
      prompt: `Which answer shows real skill in ${skillKey}?`,
      options,
      correctIndex,
    };
  });
}

function buildQuiz(skillKeys: string[]) {
  return skillKeys.flatMap((key) =>
    questionsFor(key).map((question) => ({ skillKey: key, question }))
  );
}

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const skills = await listSkills(guard.userId);
  const quizKeys = skills.slice(0, 6).map((s: { skillKey: string }) => s.skillKey);
  const quiz = buildQuiz(quizKeys);

  return Response.json({
    questions: quiz.map((item) => ({
      skillName: item.skillKey,
      id: item.question.id,
      prompt: item.question.prompt,
      options: item.question.options,
    })),
  });
}

const submitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId:  z.string(),
        skillName:   z.string(),
        choiceIndex: z.number().int().min(0).max(3),
      })
    )
    .min(1)
    .max(200),
});

export async function POST(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const parsed = submitSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Bad request.");

  const skills = await listSkills(guard.userId);
  const quizKeys = skills.slice(0, 6).map((s: { skillKey: string }) => s.skillKey);
  const bank = new Map(
    buildQuiz(quizKeys).map((item) => [item.question.id, item.question])
  );

  const correct: Record<string, number> = {};
  const totals:  Record<string, number> = {};

  for (const answer of parsed.data.answers) {
    const question = bank.get(answer.questionId);
    if (!question) return jsonError(400, "Unknown question.");
    totals[answer.skillName]   = (totals[answer.skillName]   ?? 0) + 1;
    if (answer.choiceIndex === question.correctIndex) {
      correct[answer.skillName] = (correct[answer.skillName] ?? 0) + 1;
    }
  }

  const levels: Record<string, number> = {};
  for (const name of Object.keys(totals)) {
    const ratio = (correct[name] ?? 0) / totals[name];
    levels[name.toLowerCase()] = Math.max(0, Math.min(5, Math.round(ratio * 5)));
  }

  await setAssessedLevels(guard.userId, levels);
  return Response.json({ ok: true, levels });
}
