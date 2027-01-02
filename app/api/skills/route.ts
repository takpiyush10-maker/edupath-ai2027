import { z } from "zod";
import { listSkills, replaceSkills } from "@/lib/data";
import { jsonError, requireUserId } from "@/lib/api";

const skillItemSchema = z.object({
  skillKey: z.string().min(1).max(100),
  level:    z.number().int().min(0).max(5),
});

const bodySchema = z.object({
  skills: z.array(skillItemSchema).max(50),
});

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  return Response.json({ skills: await listSkills(guard.userId) });
}

export async function PUT(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Bad request.");

  await replaceSkills(guard.userId, parsed.data.skills);
  return Response.json({ ok: true });
}
