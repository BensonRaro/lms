import { z } from "zod";

/**
 * A rejection must explain what needs to change, so the instructor can act on
 * it without a back-and-forth. Kept short enough to read at a glance.
 */
export const rejectCourseSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(20, "Explain what needs to change (at least 20 characters).")
      .max(1000, "Keep the note under 1000 characters."),
  })
  .strict();
