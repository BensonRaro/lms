import { env } from "../lib/env.js";
import type { CheckoutSessionDTO } from "../lib/learning-dto.js";
import { stripeClient } from "../lib/stripe.js";
import { type AppSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { CoursePurchase } from "../models/course-purchase.model.js";
import { Enrollment } from "../models/enrollment.model.js";import { findPublishedCourse } from "./learner-course.service.js";
import { sessionIsStaff } from "./lesson-access.service.js";
import { ensureStripeCustomer } from "./stripe-customer.service.js";

/**
 * Creates a one-time Stripe Checkout Session for a paid course. Price and user
 * come from the database and session, never the request; the webhook is the
 * only place that grants access after Stripe confirms payment.
 */
export async function startCourseCheckout(
  session: AppSession,
  courseId: string,
): Promise<CheckoutSessionDTO> {
  const course = await findPublishedCourse(courseId);
  const userId = session.user.id;

  if (
    course.pricing !== "paid" ||
    course.priceCents === null ||
    course.priceCents <= 0
  ) {
    throw new AppError(
      409,
      "NOT_PAID_COURSE",
      "This course does not require checkout.",
    );
  }

  // Authors and staff already have full access through their role.
  if (course.instructorId === userId || sessionIsStaff(session)) {
    throw new AppError(
      409,
      "ALREADY_HAS_ACCESS",
      "You already have full access to this course.",
    );
  }

  const enrolled = await Enrollment.exists({ userId, courseId: course._id });

  if (enrolled) {
    throw new AppError(
      409,
      "ALREADY_ENROLLED",
      "You are already enrolled in this course.",
    );
  }

  const purchased = await CoursePurchase.exists({ userId, courseId: course._id });

  if (purchased) {
    throw new AppError(
      409,
      "ALREADY_ENROLLED",
      "You already own this course.",
    );
  }

  const customerId = await ensureStripeCustomer({
    id: userId,
    email: session.user.email,
    name: session.user.name,
    stripeCustomerId: (session.user as { stripeCustomerId?: string | null })
      .stripeCustomerId,
  });

  const frontend = env.FRONTEND_URL.replace(/\/$/, "");
  const successUrl = `${frontend}/courses/${course._id}?checkout=success`;
  const cancelUrl = `${frontend}/courses/${course._id}?checkout=cancelled`;

  try {
    const checkout = await stripeClient.checkout.sessions.create(
      {
        mode: "payment",
        customer: customerId,
        client_reference_id: userId,
        metadata: { courseId: String(course._id), userId },
        payment_intent_data: {
          metadata: { courseId: String(course._id), userId },
        },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: course.priceCents,
              product_data: {
                name: course.title,
                description: course.subtitle || undefined,
              },
            },
          },
        ],
        success_url: successUrl,
        cancel_url: cancelUrl,
      },
      // A retried request reuses the same payable session instead of creating
      // a second one; Stripe expires the key together with the session.
      { idempotencyKey: `course-checkout:${userId}:${course._id}` },
    );

    if (!checkout.url) {
      throw new Error("Stripe returned a session without a URL");
    }

    return { url: checkout.url };
  } catch {
    throw new AppError(
      502,
      "PAYMENT_PROVIDER_UNAVAILABLE",
      "Stripe is unavailable right now. Please try again in a moment.",
    );
  }
}
