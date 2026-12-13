import { Schema, model, type InferSchemaType } from "mongoose";

/**
 * A learner's proof of course completion. The unique `{ userId, courseId }`
 * index is the business rule: a learner earns exactly one certificate per
 * course, so retrying issuance can never create a duplicate. The unique
 * `certificateNumber` is the public identifier printed on the certificate.
 */
const certificateSchema = new Schema(
  {
    /** better-auth user id. Never taken from the request body. */
    userId: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    certificateNumber: { type: String, required: true, trim: true },
    /** Snapshots so an old certificate keeps the name and title it was issued with. */
    learnerName: { type: String, required: true, trim: true, maxlength: 120 },
    courseTitle: { type: String, required: true, trim: true, maxlength: 120 },
    lessonCount: { type: Number, required: true, min: 0 },
    issuedAt: { type: Date, required: true },
  },
  { timestamps: true, strict: true },
);

// One certificate per learner per course.
certificateSchema.index({ userId: 1, courseId: 1 }, { unique: true });
// The certificate number is globally unique and is how a certificate is looked up.
certificateSchema.index({ certificateNumber: 1 }, { unique: true });
// A learner's certificates page lists newest first.
certificateSchema.index({ userId: 1, issuedAt: -1 });

export type CertificateDoc = InferSchemaType<typeof certificateSchema>;

export const Certificate = model("Certificate", certificateSchema);
