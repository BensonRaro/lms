import { describe, expect, test } from "bun:test";
import type Stripe from "stripe";
import { courseCheckoutFromEvent } from "../src/lib/stripe-checkout.js";

const COURSE_ID = "64b7f9c2e4b0a1d2c3e4f5a6";
const USER_ID = "user_123";

function completedEvent(
  session: Partial<Stripe.Checkout.Session> = {},
): Stripe.Event {
  return {
    id: "evt_1",
    object: "event",
    api_version: "2026-09-30.endive",
    created: 1_760_000_000,
    data: {
      object: {
        id: "cs_test_1",
        object: "checkout.session",
        mode: "payment",
        payment_status: "paid",
        amount_total: 4_900,
        currency: "usd",
        client_reference_id: USER_ID,
        payment_intent: "pi_123",
        metadata: { courseId: COURSE_ID, userId: USER_ID },
        ...session,
      },
    },
    livemode: false,
    pending_webhooks: 0,
    request: null,
    type: "checkout.session.completed",
  } as unknown as Stripe.Event;
}

describe("courseCheckoutFromEvent", () => {
  test("reads a paid one-time checkout for our course", () => {
    const checkout = courseCheckoutFromEvent(completedEvent());

    expect(checkout).toEqual({
      userId: USER_ID,
      courseId: COURSE_ID,
      sessionId: "cs_test_1",
      paymentIntentId: "pi_123",
      amountCents: 4_900,
      currency: "usd",
      paidAt: new Date(1_760_000_000 * 1000),
    });
  });

  test("ignores every other event type", () => {
    expect(
      courseCheckoutFromEvent({
        ...completedEvent(),
        type: "checkout.session.expired",
      } as Stripe.Event),
    ).toBeNull();
  });

  test("accepts a delayed payment that succeeds asynchronously", () => {
    expect(
      courseCheckoutFromEvent({
        ...completedEvent(),
        type: "checkout.session.async_payment_succeeded",
      } as Stripe.Event),
    ).not.toBeNull();
  });

  test("ignores subscription and unpaid checkouts", () => {
    expect(
      courseCheckoutFromEvent(completedEvent({ mode: "subscription" })),
    ).toBeNull();
    expect(
      courseCheckoutFromEvent(completedEvent({ payment_status: "unpaid" })),
    ).toBeNull();
  });

  test("requires a valid course and learner in metadata", () => {
    expect(
      courseCheckoutFromEvent(
        completedEvent({ metadata: { userId: USER_ID } }),
      ),
    ).toBeNull();
    expect(
      courseCheckoutFromEvent(
        completedEvent({
          metadata: { userId: USER_ID, courseId: "not-an-id" },
        }),
      ),
    ).toBeNull();
    expect(
      courseCheckoutFromEvent(
        completedEvent({
          metadata: { courseId: COURSE_ID },
          client_reference_id: null,
        }),
      ),
    ).toBeNull();
  });

  test("refuses metadata and reference that name different learners", () => {
    expect(
      courseCheckoutFromEvent(
        completedEvent({ client_reference_id: "someone_else" }),
      ),
    ).toBeNull();
  });

  test("falls back to the client reference id when metadata has none", () => {
    const checkout = courseCheckoutFromEvent(
      completedEvent({ metadata: { courseId: COURSE_ID } }),
    );

    expect(checkout?.userId).toBe(USER_ID);
  });

  test("ignores a session without a total", () => {
    expect(courseCheckoutFromEvent(completedEvent({ amount_total: null }))).toBeNull();
  });

  test("normalizes the currency and handles an expanded payment intent", () => {
    const checkout = courseCheckoutFromEvent(
      completedEvent({
        currency: "USD",
        payment_intent: { id: "pi_expanded" } as Stripe.PaymentIntent,
      }),
    );

    expect(checkout?.currency).toBe("usd");
    expect(checkout?.paymentIntentId).toBe("pi_expanded");
  });
});
