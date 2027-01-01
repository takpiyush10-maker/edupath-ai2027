import { z } from "zod";

// Every input that reaches a route handler is parsed with one of these schemas.

export const skillLevelSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const profileSchema = z.object({
  educationLevel: z.enum(["high_school", "under_grad", "post_grad", "other"]),
  fieldOfStudy: z.string().trim().min(1).max(120),
});

export const careerSchema = z.object({
  careerKeys: z.array(z.string().trim().min(1).max(80)).min(1).max(3),
});

export const skillInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum(["technical", "soft"]),
  selfLevel: skillLevelSchema,
});

export const assessmentAnswerSchema = z.object({
  skillName: z.string().trim().min(1).max(80),
  questionId: z.string().min(1),
  choiceIndex: z.number().int().min(0).max(9),
});

// Shape every Bedrock roadmap reply must match before it is stored.
export const aiRoadmapStepSchema = z.object({
  stepNo: z.number().int().min(1),
  title: z.string().trim().min(1).max(160),
  kind: z.enum(["course", "project", "resource", "cert"]),
  description: z.string().trim().min(1).max(1000),
  resource: z.string().url().max(500).optional(),
  estimateWeeks: z.number().int().min(1).max(24).optional(),
});

export const aiRoadmapSchema = z.object({
  careerKey: z.string().trim().min(1).max(80),
  steps: z.array(aiRoadmapStepSchema).min(1).max(30),
});

export const assistantMessageSchema = z.object({
  message: z.string().trim().min(1).max(2000),
});

export const documentMetaSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  contentType: z.enum(["application/pdf", "image/png", "image/jpeg"]),
  sizeBytes: z.number().int().min(1).max(10 * 1024 * 1024),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type CareerInput = z.infer<typeof careerSchema>;
export type SkillInput = z.infer<typeof skillInputSchema>;
export type AiRoadmap = z.infer<typeof aiRoadmapSchema>;
