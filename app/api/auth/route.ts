import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE } from "@/lib/auth";
import { createUser, findUserByEmail, verifyPassword } from "@/lib/data/store";
import { jsonError } from "@/lib/api";

const bodySchema = z.discriminatedUnion("action", [
  z.object({
    action:   z.literal("signup"),
    email:    z.string().trim().email().max(200),
    name:     z.string().trim().min(1).max(120).optional(),
    password: z.string().min(8).max(200),
  }),
  z.object({
    action:   z.literal("login"),
    email:    z.string().trim().email().max(200),
    password: z.string().min(1).max(200),
  }),
  z.object({ action: z.literal("logout") }),
]);

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Bad request.");

  const body  = parsed.data;
  const store = await cookies();

  if (body.action === "logout") {
    store.delete(SESSION_COOKIE);
    return Response.json({ ok: true });
  }

  if (body.action === "signup") {
    const exists = await findUserByEmail(body.email);
    if (exists) return jsonError(409, "That email already has an account.");
    const user = await createUser({ email: body.email, password: body.password });
    store.set(SESSION_COOKIE, user.id, {
      httpOnly: true, sameSite: "lax", path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
    });
    return Response.json({ ok: true, userId: user.id });
  }

  // login
  const user = await findUserByEmail(body.email);
  if (!user) return jsonError(401, "Wrong email or password.");
  const ok = await verifyPassword(user.id, body.password);
  if (!ok) return jsonError(401, "Wrong email or password.");
  store.set(SESSION_COOKIE, user.id, {
    httpOnly: true, sameSite: "lax", path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
  return Response.json({ ok: true, userId: user.id });
}
