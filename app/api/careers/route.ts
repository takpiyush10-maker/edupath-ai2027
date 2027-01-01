import { listTemplates } from "@/lib/data";

export async function GET() {
  const templates = await listTemplates();
  return Response.json({
    careers: templates.map((t) => ({
      careerKey: t.careerKey,
      title: t.title,
      requiredSkills: t.requiredSkills,
    })),
  });
}
