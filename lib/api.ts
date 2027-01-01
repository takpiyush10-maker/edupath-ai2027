import { getSessionUserId } from "@/lib/auth";

export function jsonError(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

export async function requireUserId(): Promise<
  { userId: string } | { response: Response }
> {
  const userId = await getSessionUserId();
  if (!userId) return { response: jsonError(401, "Please log in first.") };
  return { userId };
}
