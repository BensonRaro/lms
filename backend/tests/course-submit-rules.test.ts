import { describe, expect, test } from "bun:test";
import { assertReadyForReview } from "../src/services/course-fields.js";
import type { CourseDraftInput } from "../src/validators/course.validator.js";

function completeDraft(): CourseDraftInput {
  return {
    title: "Build a video course",
    subtitle: "",
    description: "A course long enough to pass the submission description check.",
    category: "Web Development",
    level: "beginner",
    thumbnailPublicId: "lms/course-thumbnails/user-1/thumb",
    pricing: "free",
    priceCents: null,
    sections: [
      {
        title: "Getting started",
        lessons: [
          {
            title: "Welcome",
            summary: "",
            content: "Intro notes.",
            videoPublicId: "lms/lesson-videos/user-1/lesson",
          },
        ],
      },
    ],
  };
}

describe("assertReadyForReview", () => {
  test("accepts a course where every lesson has a video", () => {
    expect(() => assertReadyForReview(completeDraft())).not.toThrow();
  });

  test("blocks submission when a lesson has no video", () => {
    const draft = completeDraft();
    draft.sections[0]!.lessons[0]!.videoPublicId = null;

    expect(() => assertReadyForReview(draft)).toThrow(
      /a video for every lesson/,
    );
  });
});
