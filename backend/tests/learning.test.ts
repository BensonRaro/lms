import { describe, expect, test } from "bun:test";
import {
  decideCourseAccess,
  decideLessonAccess,
  isLessonPlayable,
  type AccessContext,
} from "../src/lib/learning-access.js";
import {
  clampPosition,
  COMPLETION_RATIO,
  courseProgress,
  isCompleteAt,
  isStaleBeat,
} from "../src/lib/learning-progress.js";
import { lessonProgressSchema } from "../src/validators/learning.validator.js";
import { learnerLessonVideoSchema } from "../src/validators/media.validator.js";

const base: AccessContext = {
  published: true,
  enrolled: false,
  owner: false,
  staff: false,
  preview: false,
  pricing: "free",
};

describe("decideLessonAccess", () => {
  test("denies a lesson whose course is not published", () => {
    expect(decideLessonAccess({ ...base, published: false })).toBe("forbidden");
  });

  test("enrolled learners reach every lesson", () => {
    expect(
      decideLessonAccess({ ...base, enrolled: true, pricing: "paid" }),
    ).toBe("full");
  });

  test("authors and staff bypass enrollment", () => {
    expect(decideLessonAccess({ ...base, owner: true })).toBe("full");
    expect(decideLessonAccess({ ...base, staff: true })).toBe("full");
  });

  test("the flagged preview lesson is open to everyone", () => {
    expect(
      decideLessonAccess({ ...base, preview: true, pricing: "paid" }),
    ).toBe("preview");
    expect(isLessonPlayable("preview")).toBe(true);
  });

  test("a free course asks for enrollment, a paid one asks for checkout", () => {
    expect(decideLessonAccess(base)).toBe("enrollment_required");
    expect(decideLessonAccess({ ...base, pricing: "paid" })).toBe(
      "checkout_required",
    );
    expect(isLessonPlayable("enrollment_required")).toBe(false);
    expect(isLessonPlayable("checkout_required")).toBe(false);
  });

  test("enrollment wins over the paid gate", () => {
    expect(
      decideLessonAccess({ ...base, enrolled: true, pricing: "paid" }),
    ).toBe("full");
  });
});

describe("decideCourseAccess", () => {
  test("paid courses stay behind checkout until enrolled", () => {
    expect(
      decideCourseAccess({
        enrolled: false,
        owner: false,
        staff: false,
        pricing: "paid",
      }),
    ).toBe("checkout_required");
  });

  test("free courses use the enrollable landing page", () => {
    expect(
      decideCourseAccess({
        enrolled: false,
        owner: false,
        staff: false,
        pricing: "free",
      }),
    ).toBe("preview");
  });

  test("enrollment, ownership and staff unlock the player", () => {
    for (const key of ["enrolled", "owner", "staff"] as const) {
      expect(
        decideCourseAccess({
          enrolled: false,
          owner: false,
          staff: false,
          pricing: "paid",
          [key]: true,
        }),
      ).toBe("full");
    }
  });
});

describe("clampPosition", () => {
  test("never reports a negative position", () => {
    expect(clampPosition(-50, 10_000)).toBe(0);
  });

  test("never reports past the video duration", () => {
    expect(clampPosition(12_000, 10_000)).toBe(10_000);
  });

  test("keeps the position when duration is unknown", () => {
    expect(clampPosition(4_200, 0)).toBe(4_200);
  });
});

describe("isCompleteAt", () => {
  test("requires ninety percent watched", () => {
    const duration = 10_000;
    expect(isCompleteAt(duration * COMPLETION_RATIO - 1, duration)).toBe(false);
    expect(isCompleteAt(duration * COMPLETION_RATIO, duration)).toBe(true);
  });

  test("an unknown duration never completes a lesson", () => {
    expect(isCompleteAt(5_000, 0)).toBe(false);
  });
});

describe("courseProgress", () => {
  test("derives a rounded percentage from completed lessons", () => {
    expect(courseProgress(3, 1)).toEqual({
      completedLessons: 1,
      totalLessons: 3,
      percent: 33,
    });
  });

  test("an empty course is zero rather than a divide-by-zero", () => {
    expect(courseProgress(0, 0)).toEqual({
      completedLessons: 0,
      totalLessons: 0,
      percent: 0,
    });
  });

  test("completed lessons can never exceed the course total", () => {
    expect(courseProgress(2, 5)).toEqual({
      completedLessons: 2,
      totalLessons: 2,
      percent: 100,
    });
  });
});

describe("isStaleBeat", () => {
  test("a first heartbeat is never stale", () => {
    expect(isStaleBeat(1, undefined)).toBe(false);
    expect(isStaleBeat(1, null)).toBe(false);
  });

  test("older and repeated beats are rejected", () => {
    expect(isStaleBeat(4, 5)).toBe(true);
    expect(isStaleBeat(5, 5)).toBe(true);
  });

  test("a newer beat is accepted", () => {
    expect(isStaleBeat(6, 5)).toBe(false);
  });
});

describe("lessonProgressSchema", () => {
  test("accepts a heartbeat", () => {
    expect(
      lessonProgressSchema.parse({
        positionMs: 12_000,
        durationMs: 60_000,
        beat: 3,
      }),
    ).toEqual({ positionMs: 12_000, durationMs: 60_000, beat: 3 });
  });

  test("rejects unknown keys and fractional milliseconds", () => {
    expect(
      lessonProgressSchema.safeParse({
        positionMs: 12_000,
        durationMs: 60_000,
        beat: 3,
        completedAt: "2026-01-01",
      }).success,
    ).toBe(false);
    expect(
      lessonProgressSchema.safeParse({
        positionMs: 1.5,
        durationMs: 60_000,
        beat: 3,
      }).success,
    ).toBe(false);
  });

  test("rejects negative or absurdly large values", () => {
    expect(
      lessonProgressSchema.safeParse({
        positionMs: -1,
        durationMs: 60_000,
        beat: 1,
      }).success,
    ).toBe(false);
    expect(
      lessonProgressSchema.safeParse({
        positionMs: 0,
        durationMs: 25 * 60 * 60 * 1000,
        beat: 1,
      }).success,
    ).toBe(false);
  });
});

describe("learnerLessonVideoSchema", () => {
  test("accepts a valid course and lesson pair", () => {
    const id = "64b7f9c2e4b0a1d2c3e4f5a6";
    expect(learnerLessonVideoSchema.parse({ courseId: id, lessonId: id })).toEqual(
      { courseId: id, lessonId: id },
    );
  });

  test("rejects a malformed id and extra fields", () => {
    expect(
      learnerLessonVideoSchema.safeParse({
        courseId: "not-an-id",
        lessonId: "64b7f9c2e4b0a1d2c3e4f5a6",
      }).success,
    ).toBe(false);
    expect(
      learnerLessonVideoSchema.safeParse({
        courseId: "64b7f9c2e4b0a1d2c3e4f5a6",
        lessonId: "64b7f9c2e4b0a1d2c3e4f5a6",
        publicId: "lms/lesson-videos/x/y",
      }).success,
    ).toBe(false);
  });
});
