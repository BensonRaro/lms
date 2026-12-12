import mongoose from "mongoose";
import type Stripe from "stripe";
import { writeAuditLog } from "../lib/audit-log.js";
import { courseCheckoutFromEvent, type CourseCheckout } from "../lib/stripe-checkout.js";
import { Course } from "../models/course.model.js";
import { CoursePurchase } from "../models/course-purchase.model.js";
import { Enrollment } from "../models/enrollment.model.js";

function isDuplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: number }).code === 11000
  );
}

/**
 * Grants access after a verified Stripe payment. The purchase row, enrollment
 * and audit entry commit together, and the unique session id makes a repeated
 * webhook delivery a no-op.
 */
async function fulfillPurchase(checkout: CourseCheckout) {
  const course = await Course.findById(checkout.courseId)
    .select("_id")
    .lean<{ _id: mongoose.Types.ObjectId }>();

  if (!course) return;

  const transaction = await mongoose.startSession();

  try {
    await transaction.withTransaction(async () => {
      const already = await CoursePurchase.findOne({
        stripeSessionId: checkout.sessionId,
      })
        .session(transaction)
        .lean();

      if (already) return;

      await CoursePurchase.create(
        [
          {
            userId: checkout.userId,
            courseId: course._id,
            stripeSessionId: checkout.sessionId,
            stripePaymentIntentId: checkout.paymentIntentId,
            amountCents: checkout.amountCents,
            currency: checkout.currency,
            paidAt: checkout.paidAt,
          },
        ],
        { session: transaction },
      );

      await Enrollment.findOneAndUpdate(
        { userId: checkout.userId, courseId: course._id },
        {
          $setOnInsert: {
            userId: checkout.userId,
            courseId: course._id,
            lastAccessedAt: new Date(),
          },
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
          session: transaction,
        },
      );

      await writeAuditLog(
        {
          actorId: checkout.userId,
          action: "course.purchased",
          targetType: "course",
          targetId: String(course._id),
          metadata: {
            amountCents: checkout.amountCents,
            currency: checkout.currency,
            stripeSessionId: checkout.sessionId,
          },
        },
        transaction,
      );
    });
  } catch (error) {
    // A concurrent delivery already fulfilled this session; nothing is missing.
    if (!isDuplicateKey(error)) throw error;
  } finally {
    await transaction.endSession();
  }
}

/**
 * Better Auth's Stripe plugin verifies the signature, then hands every event
 * here. Only paid course checkouts matter; everything else is ignored.
 */
export async function handleStripeEvent(event: Stripe.Event): Promise<void> {
  const checkout = courseCheckoutFromEvent(event);
  if (!checkout) return;

  await fulfillPurchase(checkout);
}
