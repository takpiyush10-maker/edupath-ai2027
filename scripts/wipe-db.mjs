import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";

config(); // load .env

const adapter = new PrismaPg({ connectionString: process.env.PRISMA_DATABASE_URL });
const db = new PrismaClient({ adapter });

const d  = await db.document.deleteMany({});
const ri = await db.roadmapItem.deleteMany({});
const r  = await db.roadmap.deleteMany({});
const a  = await db.assessment.deleteMany({});
const sk = await db.userSkill.deleteMany({});
const p  = await db.profile.deleteMany({});
const u  = await db.user.deleteMany({});

console.log("✓ DB wiped:", {
  users: u.count, profiles: p.count, skills: sk.count,
  assessments: a.count, roadmaps: r.count, documents: d.count,
});

await db.$disconnect();
