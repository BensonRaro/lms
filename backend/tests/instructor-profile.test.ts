import { describe, expect, test } from "bun:test";
import {
  instructorProfileUpdateSchema,
  type ExpertiseTopic,
} from "../src/validators/instructor.validator.js";

const valid = {
  headline: "I help beginners ship their first React app",
  bio: "I have taught web development for a decade and focus on practical, project-based lessons learners can finish.",
  expertise: ["Web Development", "Design"] as ExpertiseTopic[],
  experienceYears: 10,
};

describe("instructorProfileUpdateSchema", () => {
  test("accepts a complete profile and trims text fields", () => {
    const parsed = instructorProfileUpdateSchema.parse({
      ...valid,
      headline: `  ${valid.headline}  `,
      bio: `  ${valid.bio}  `,
    });

    expect(parsed).toEqual(valid);
  });

  test("rejects unknown fields such as role or userId", () => {
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        userId: "someone-else",
      }).success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({ ...valid, role: "admin" })
        .success,
    ).toBe(false);
  });

  test("enforces headline and bio bounds", () => {
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        headline: "too short",
      }).success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        headline: "x".repeat(121),
      }).success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        bio: "Too short to tell learners anything.",
      }).success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        bio: "x".repeat(1001),
      }).success,
    ).toBe(false);
  });

  test("requires one to five valid expertise topics", () => {
    expect(
      instructorProfileUpdateSchema.safeParse({ ...valid, expertise: [] })
        .success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        expertise: [
          "Web Development",
          "Data Science",
          "Design",
          "AI & Machine Learning",
          "Business",
          "Marketing",
        ],
      }).success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        expertise: ["Underwater Basket Weaving"],
      }).success,
    ).toBe(false);
  });

  test("requires whole years of experience between 0 and 60", () => {
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        experienceYears: 0,
      }).success,
    ).toBe(true);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        experienceYears: 60,
      }).success,
    ).toBe(true);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        experienceYears: -1,
      }).success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        experienceYears: 61,
      }).success,
    ).toBe(false);
    expect(
      instructorProfileUpdateSchema.safeParse({
        ...valid,
        experienceYears: 2.5,
      }).success,
    ).toBe(false);
  });
});
