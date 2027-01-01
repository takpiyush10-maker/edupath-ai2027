import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { findUserById, findUserByEmail } from "@/lib/data/store";

export const SESSION_COOKIE = "edupath_uid";

// DEV-ONLY auth shim. Amplify Gen 3 managed auth replaces signup/login
// and this file keeps only session reading once the backend exists.
// Passwords here are salted SHA-256, acceptable only because this store
// is in-memory and never leaves the local machine.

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

export async function login(
  email: string,
  password: string
): Promise<string | null> {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const { hash } = hashPassword(password, user.salt);
  if (hash !== user.passwordHash) return null;
  return user.id;
}
