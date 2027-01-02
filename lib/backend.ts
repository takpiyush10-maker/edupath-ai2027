// Amplify Gen 3 backend helpers — stubbed out.
// All data now goes through Prisma (lib/db.ts). This file is kept
// so existing imports compile; none of these functions are called.

export function backendEnabled(): boolean { return false; }
export function backendUrl(): string { return ""; }
export function publishableKey(): string { return ""; }
export function serverDb(): never { throw new Error("Amplify backend not configured."); }
export interface BackendUser { id: string; email: string | null; name: string | null; }
export async function getBackendUser(): Promise<BackendUser | null> { return null; }
