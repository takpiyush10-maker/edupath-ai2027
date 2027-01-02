// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require("@prisma/client") as typeof import("@prisma/client");
import { PrismaPg } from "@prisma/adapter-pg";

function createClient() {
  const connectionString =
    process.env.PRISMA_DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error("PRISMA_DATABASE_URL is not set.");
  }
  const adapter = new PrismaPg({ connectionString });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new PrismaClient({ adapter } as any);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const globalForPrisma = globalThis as unknown as { prisma?: any };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
