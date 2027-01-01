import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE, hashPassword, login } from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/data/store";
import { jsonError } from "@/lib/api";
import {
  backendEnabled,
  backendUrl,
  publishableKey,
} from "@/lib/backend";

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

interface CookieOut {
  name: string;
  value: string;
  maxAge: number | undefined;
}

function parseCookies(setCookies: string[]): CookieOut[] {
  const out: CookieOut[] = [];
  for (const raw of setCookies) {
    const [pair] = raw.split(";");
    const eq = pair.indexOf("=");
    if (eq === -1) continue;
    const name = pair.slice(0, eq).trim();
    let value = pair.slice(eq + 1).trim();
    if (!name || !value) continue; // empty-value copies clear old sessions
    try {
      value = decodeURIComponent(value);
    } catch {
      // keep as-is
    }
    const maxAgeMatch = raw.match(/max-age=(\d+)/i);
    out.push({
      name,
      value,
      maxAge: maxAgeMatch ? Number(maxAgeMatch[1]) : undefined,
    });
  }
  return out;
}

async function proxyAuth(
  path: string,
  body: unknown,
  origin: string
): Promise<Response> {
  return fetch(`${backendUrl()}/auth/${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      apikey: publishableKey(),
      origin,
    },
    body: JSON.stringify(body),
  });
}

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Bad request.");

  const body = parsed.data;
  const store = await cookies();

  if (body.action === "logout") {
    if (backendEnabled()) {
      await proxyAuth(
        "sign-out",
        {},
        new URL(request.url).origin
      ).catch(() => null);
      // backend cookie clearing is proxied above; local copy removed too
    }
    store.delete(SESSION_COOKIE);
    return Response.json({ ok: true });
  }

  if (backendEnabled()) {
    const origin = new URL(request.url).origin;
    const path = body.action === "signup" ? "sign-up/email" : "sign-in/email";
    const upstream = await proxyAuth(
      path,
      body.action === "signup"
        ? { email: body.email, password: body.password, name: body.name }
        : { email: body.email, password: body.password },
      origin
    );
    if (!upstream.ok) {
      return jsonError(
        upstream.status === 401 || upstream.status === 400
          ? 401
          : upstream.status,
        "Sign-in failed. Check your email and password."
      );
    }
    const raw =
      typeof upstream.headers.getSetCookie === "function"
        ? upstream.headers.getSetCookie()
        : [];
    const setCookies = raw.length > 0 ? raw : [];
    for (const cookie of parseCookies(setCookies)) {
      store.set(cookie.name, cookie.value, {
        httpOnly: true,
        path: "/",
        sameSite: "lax",
        secure: cookie.name.startsWith("__Host-") || cookie.name.startsWith("__Secure-"),
        maxAge: cookie.maxAge,
      });
    }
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
