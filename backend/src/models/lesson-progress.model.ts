import { Schema, model, type InferSchemaType } from "mongoose";

/**
 * One learner's playback state for one lesson. Progress grows unbounded across
 * a catalog, so it is its own collection instead of an embedded array.
 *
 * `beat` is a client sequence number used to reject out-of-order heartbeats:
 * a stale request (lower beat) can never move a learner backwards.
 */
const lessonProgressSchema = new Schema(
  {
    userId: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    /** Mongo id of the lesson inside the course's `sections.lessons` array. */
    lessonId: { type: Schema.Types.ObjectId, required: true },
    lastPositionMs: { type: Number, default: 0, min: 0 },
    durationMs: { type: Number, default: 0, min: 0 },
    completedAt: { type: Date, default: null },
    /** Last accepted heartbeat sequence. */
    beat: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, strict: true },
);

// Business rule: one progress row per learner and lesson.
lessonProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
// Course progress is counted per learner and course.
lessonProgressSchema.index({ userId: 1, courseId: 1 });
// Instructor analytics counts completions per course.
lessonProgressSchema.index({ courseId: 1, completedAt: 1 });

export type LessonProgressDoc = InferSchemaType<typeof lessonProgressSchema>;

export const LessonProgress = model("LessonProgress", lessonProgressSchema);
