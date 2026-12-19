import { Schema, model, type InferSchemaType } from "mongoose";

/**
 * One learner's rating of one course. The unique `{ userId, courseId }` index
 * is the business rule behind "rate the course once": an upsert can change the
 * star value but can never create a second rating.
 */
const courseRatingSchema = new Schema(
  {
    /** better-auth user id. Never taken from the request body. */
    userId: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    /** Whole stars, 1–5. Validated before it reaches this model. */
    value: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true, strict: true },
);

courseRatingSchema.index({ userId: 1, courseId: 1 }, { unique: true });
// The course summary aggregates buckets of stars.
courseRatingSchema.index({ courseId: 1, value: 1 });
// Instructor feedback feed merges ratings newest-first per course.
courseRatingSchema.index({ courseId: 1, createdAt: -1 });

export type CourseRatingDoc = InferSchemaType<typeof courseRatingSchema>;
export const CourseRating = model("CourseRating", courseRatingSchema);
