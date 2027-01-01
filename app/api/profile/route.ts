import { careerSchema, profileSchema } from "@/lib/validation/schemas";
import { getProfile, saveProfile } from "@/lib/data/store";
import { jsonError, requireUserId } from "@/lib/api";

export async function GET() {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const profile = await getProfile(guard.userId);
  return Response.json({ profile });
}

export async function PUT(request: Request) {
  const guard = await requireUserId();
  if ("response" in guard) return guard.response;

  const raw = await request.json().catch(() => null);
  const parsedProfile = profileSchema.safeParse(raw?.profile);
  const parsedCareers = careerSchema.safeParse(raw?.careers);
  if (!parsedProfile.success || !parsedCareers.success) {
    return jsonError(400, "Bad request.");
  }

  await saveProfile(guard.userId, {
    ...parsedProfile.data,
    careerKeys: parsedCareers.data.careerKeys,
  });
  return Response.json({ ok: true });
}
