import { describe, expect, it } from "vitest";
import {
  aiRoadmapSchema,
  documentMetaSchema,
  profileSchema,
} from "@/lib/validation/schemas";

describe("profileSchema", () => {
  it("accepts a valid profile", () => {
    expect(
      profileSchema.safeParse({
        educationLevel: "under_grad",
        fieldOfStudy: "Computer Science",
      }).success
    ).toBe(true);
  });

  it("rejects an unknown education level", () => {
    expect(
      profileSchema.safeParse({
        educationLevel: "phd_honorary",
        fieldOfStudy: "x",
      }).success
    ).toBe(false);
  });
});

describe("aiRoadmapSchema", () => {
  it("accepts a valid AI roadmap reply", () => {
    expect(
      aiRoadmapSchema.safeParse({
        careerKey: "data_analyst",
        steps: [
          {
            stepNo: 1,
            title: "Learn SQL",
            kind: "course",
            description: "Work through a SQL course.",
            resource: "https://example.com",
            estimateWeeks: 3,
          },
        ],
      }).success
    ).toBe(true);
  });

  it("rejects a bad URL and an unknown kind", () => {
    expect(
      aiRoadmapSchema.safeParse({
        careerKey: "data_analyst",
        steps: [
          {
            stepNo: 1,
            title: "t",
            kind: "video",
            description: "d",
            resource: "not-a-url",
          },
        ],
      }).success
    ).toBe(false);
  });

  it("rejects an empty step list", () => {
    expect(
      aiRoadmapSchema.safeParse({ careerKey: "x", steps: [] }).success
    ).toBe(false);
  });
});

describe("documentMetaSchema", () => {
  it("rejects an oversize file", () => {
    expect(
      documentMetaSchema.safeParse({
        fileName: "resume.pdf",
        contentType: "application/pdf",
        sizeBytes: 11 * 1024 * 1024,
      }).success
    ).toBe(false);
  });

  it("rejects a disallowed type", () => {
    expect(
      documentMetaSchema.safeParse({
        fileName: "resume.exe",
        contentType: "application/octet-stream",
        sizeBytes: 1024,
      }).success
    ).toBe(false);
  });
});
