import { listTemplates } from "@/lib/data";

export async function GET() {
  const templates = await listTemplates();
  return Response.json({
    careers: templates.map((t: { key: string; title: string; skills: string[] }) => ({
      careerKey: t.key,
      title: t.title,
      requiredSkills: t.skills.map((name: string) => ({ name, minLevel: 3 })),
    })),
  });
}
