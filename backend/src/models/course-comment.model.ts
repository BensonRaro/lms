import { Schema, model, type InferSchemaType } from "mongoose";

/**
 * A learner's written comment on a course. Comments are unbounded, so they
 * live in their own collection (one document per comment) instead of being
 * embedded in the course or the rating.
 *
 * `authorName` is a display snapshot taken from the session at post time, so
 * listing a page never needs a second query against the auth collection.
 */
const courseCommentSchema = new Schema(
  {
    /** better-auth user id. Ownership checks use this, never the body. */
    userId: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    /** Plain text; rendered as text, never as HTML or markdown. */
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
  },
  { timestamps: true, strict: true },
);

// Newest-first pages of one course's comments.
courseCommentSchema.index({ courseId: 1, createdAt: -1, _id: -1 });
// "Your comments" and future moderation lists per learner.
courseCommentSchema.index({ userId: 1, createdAt: -1 });

export type CourseCommentDoc = InferSchemaType<typeof courseCommentSchema>;
export const CourseComment = model("CourseComment", courseCommentSchema);
