import { z } from "zod";

/**
 * The editor only sends the public id of a video it already uploaded. The
 * server checks ownership and builds the delivery URL, so no client-supplied
 * path or URL ever reaches Cloudinary.
 */
export const lessonVideoUrlSchema = z
  .object({
    publicId: z.string().trim().min(1).max(255),
  })
  .strict();

export type LessonVideoUrlInput = z.infer<typeof lessonVideoUrlSchema>;

/**
 * Learner playback is addressed by lesson, never by a media id: the service
 * looks the lesson up in a published course and checks enrollment/preview.
 */
export const learnerLessonVideoSchema = z
  .object({
    courseId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid course id."),
    lessonId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid lesson id."),
  })
  .strict();

export type LearnerLessonVideoInput = z.infer<typeof learnerLessonVideoSchema>;
