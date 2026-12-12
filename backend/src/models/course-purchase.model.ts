import { Schema, model, type InferSchemaType } from "mongoose";

/**
 * One completed Stripe payment for a course. The unique session id makes the
 * webhook idempotent: Stripe may deliver the same event twice, but the second
 * delivery can never charge a second entitlement or audit row.
 */
const coursePurchaseSchema = new Schema(
  {
    /** better-auth user id, taken from the verified Stripe event. */
    userId: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    stripeSessionId: { type: String, required: true },
    stripePaymentIntentId: { type: String, default: null },
    /** What the learner actually paid, as reported by Stripe. */
    amountCents: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, lowercase: true },
    paidAt: { type: Date, required: true },
  },
  { timestamps: true, strict: true },
);

coursePurchaseSchema.index({ stripeSessionId: 1 }, { unique: true });
// A learner owns a course once; this also stops a duplicate checkout session
// from creating a second purchase after a race.
coursePurchaseSchema.index({ userId: 1, courseId: 1 }, { unique: true });
coursePurchaseSchema.index({ courseId: 1, paidAt: -1 });

export type CoursePurchaseDoc = InferSchemaType<typeof coursePurchaseSchema>;

export const CoursePurchase = model("CoursePurchase", coursePurchaseSchema);
