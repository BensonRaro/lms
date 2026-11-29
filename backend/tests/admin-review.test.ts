import { describe, expect, test } from "bun:test";
import { rejectCourseSchema } from "../src/validators/admin.validator.js";

describe("rejectCourseSchema", () => {
  test("rejects a note that does not explain the change", () => {
    expect(rejectCourseSchema.safeParse({ reason: "too short" }).success).toBe(
      false,
    );
  });

  test("trims and accepts a useful note", () => {
    const parsed = rejectCourseSchema.parse({
      reason: "  Add written notes beneath both videos in section 2.  ",
    });

    expect(parsed.reason).toBe(
      "Add written notes beneath both videos in section 2.",
    );
  });

  test("rejects unknown fields and oversized notes", () => {
    expect(
      rejectCourseSchema.safeParse({
        reason: "x".repeat(20),
        status: "published",
      }).success,
    ).toBe(false);
    expect(
      rejectCourseSchema.safeParse({ reason: "x".repeat(1001) }).success,
    ).toBe(false);
  });
});
