import { Schema, model, type InferSchemaType } from "mongoose";

/**
 * A learner's access to one course. The unique `{ userId, courseId }` index is
 * the business rule: enrolling twice can never create a second row, so the
 * enroll endpoint is safe to retry.
 */
const enrollmentSchema = new Schema(
  {
    /** better-auth user id. Never taken from the request body. */
    userId: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    /** Last lesson the learner opened, used to resume across devices. */
    lastLessonId: { type: String, default: null },
    lastAccessedAt: { type: Date, default: null },
  },
  { timestamps: true, strict: true },
);

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });
// "My learning" style lists page newest activity first per learner.
enrollmentSchema.index({ userId: 1, updatedAt: -1 });
// Instructor analytics counts enrollments and latest activity per course.
enrollmentSchema.index({ courseId: 1, createdAt: -1 });

export type EnrollmentDoc = InferSchemaType<typeof enrollmentSchema>;

export const Enrollment = model("Enrollment", enrollmentSchema);
