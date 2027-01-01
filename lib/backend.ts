// Server-only helpers for the Amplify Gen 3 backend.
// No secrets live here: the URL and publishable key are deployment
// variables, and privileged access comes from SigV4 (IAM role).

import { cookies } from "next/headers";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

export function backendEnabled(): boolean {
  return Boolean(
    process.env.AMPLIFY_BACKEND_URL &&
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
  );
}

export function backendUrl(): string {
  return process.env.AMPLIFY_BACKEND_URL!;
}

export function publishableKey(): string {
  return process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!;
}

// service_role client: bypasses RLS, so every call filters by user_id itself.
export function serverDb() {
  return createClient(backendUrl(), {
    awsCredentialsProvider: fromNodeProviderChain(),
  });
}

export interface BackendUser {
  id: string;
  email: string | null;
  name: string | null;
}

export async function getBackendUser(): Promise<BackendUser | null> {
  if (!backendEnabled()) return null;
  const auth = createServerAuth({
    baseUrl: `${backendUrl()}/auth`,
    publishableKey: publishableKey(),
    cookies: await cookies(),
  });
  try {
    const { data } = await auth.getSession();
    const user = (data as { user?: { id?: string; email?: string; name?: string } } | null)
      ?.user;
    if (!user?.id) return null;
    return { id: user.id, email: user.email ?? null, name: user.name ?? null };
  } catch {
    return null;
  }
}
