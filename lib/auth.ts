import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { findUserById, findUserByEmail, verifyPassword } from "@/lib/data/store";

export const SESSION_COOKIE = "edupath_uid";

export function hashPassword(password: string, salt?: string) {
  const useSalt = salt ?? randomBytes(16).toString("hex");
  const hash = createHash("sha256")
    .update(`${useSalt}:${password}`)
    .digest("hex");
  return { salt: useSalt, hash };
}

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const userId = store.get(SESSION_COOKIE)?.value;
  if (!userId) return null;
  const user = await findUserById(userId);
  return user ? user.id : null;
}

export async function login(email: string, password: string): Promise<string | null> {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const ok = await verifyPassword(user.id, password);
  return ok ? user.id : null;
}
