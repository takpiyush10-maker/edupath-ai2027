import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE, hashPassword, login } from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/data/store";
import { jsonError } from "@/lib/api";

const bodySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("signup"),
    email: z.string().trim().email().max(200),
    name: z.string().trim().min(1).max(120),
    password: z.string().min(8).max(200),
  }),
  z.object({
    action: z.literal("login"),
    email: z.string().trim().email().max(200),
    password: z.string().min(1).max(200),
  }),
  z.object({ action: z.literal("logout") }),
]);

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Bad request.");

  const body = parsed.data;
  const store = await cookies();

  if (body.action === "logout") {
    store.delete(SESSION_COOKIE);
    return Response.json({ ok: true });
  }

  if (body.action === "signup") {
    if (await findUserByEmail(body.email)) {
      return jsonError(409, "That email already has an account.");
    }
    const { salt, hash } = hashPassword(body.password);
    const user = await createUser({
      email: body.email,
      name: body.name,
      salt,
      passwordHash: hash,
    });
    store.set(SESSION_COOKIE, user.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return Response.json({ ok: true, userId: user.id });
  }

  const userId = await login(body.email, body.password);
  if (!userId) return jsonError(401, "Wrong email or password.");
  store.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return Response.json({ ok: true, userId });
}
