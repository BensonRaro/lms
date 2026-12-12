import type Stripe from "stripe";

/**
 * The course entitlement carried by a completed one-time Checkout Session.
 * Everything here is copied from the signed Stripe event, never from a request.
 */
export type CourseCheckout = {
  userId: string;
  courseId: string;
  sessionId: string;
  paymentIntentId: string | null;
  amountCents: number;
  currency: string;
  paidAt: Date;
};

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/**
 * Reads a paid course Checkout Session out of a Stripe event. Returns null for
 * every other event (subscriptions, unpaid sessions, missing or mismatched
 * metadata) so the webhook handler can ignore it safely.
 */
export function courseCheckoutFromEvent(
  event: Stripe.Event,
): CourseCheckout | null {
  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded"
  ) {
    return null;
  }

  const session = event.data.object as Stripe.Checkout.Session;

  if (session.mode !== "payment" || session.payment_status !== "paid") {
    return null;
  }

  const metadata = session.metadata ?? {};
  const metadataUserId = metadata.userId ?? null;
  const referenceUserId = session.client_reference_id ?? null;

  // Both identifiers are set when we create the session. If they disagree the
  // event does not describe the learner we think it does, so refuse it.
  if (metadataUserId && referenceUserId && metadataUserId !== referenceUserId) {
    return null;
  }

  const userId = metadataUserId ?? referenceUserId;
  const courseId = metadata.courseId ?? null;

  if (!userId || !courseId || !OBJECT_ID.test(courseId)) return null;
  if (session.amount_total === null || !Number.isInteger(session.amount_total)) {
    return null;
  }

  return {
    userId,
    courseId,
    sessionId: session.id,
    paymentIntentId:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : (session.payment_intent?.id ?? null),
    amountCents: session.amount_total,
    currency: (session.currency ?? "usd").toLowerCase(),
    paidAt: new Date(event.created * 1000),
  };
}
