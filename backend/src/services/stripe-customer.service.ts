import { auth } from "../lib/auth.js";
import { stripeClient } from "../lib/stripe.js";
import { AppError } from "../middlewares/error.js";

type StripeUser = {
  id: string;
  email: string;
  name?: string | null;
  stripeCustomerId?: string | null;
};

/**
 * Returns the Better Auth Stripe customer for a user, creating and linking one
 * on first use. Accounts created before the plugin was enabled have no id yet,
 * so this keeps checkout working without a data migration.
 */
export async function ensureStripeCustomer(user: StripeUser) {
  const context = await auth.$context;

  if (user.stripeCustomerId) return user.stripeCustomerId;

  // The session may omit plugin fields, so confirm what the user row holds
  // before creating a second Stripe customer for the same learner.
  const record = await context.internalAdapter.findUserById(user.id);
  const stored = (record as { stripeCustomerId?: string | null } | null)
    ?.stripeCustomerId;

  if (stored) return stored;

  let customerId: string;

  try {
    const customer = await stripeClient.customers.create({
      email: user.email,
      name: user.name ?? undefined,
      metadata: { userId: user.id, customerType: "user" },
    });
    customerId = customer.id;
  } catch {
    throw new AppError(
      502,
      "PAYMENT_PROVIDER_UNAVAILABLE",
      "Stripe is unavailable right now. Please try again in a moment.",
    );
  }

  await context.internalAdapter.updateUser(user.id, {
    // The Stripe plugin owns this field on the Better Auth user model.
    stripeCustomerId: customerId,
  });

  return customerId;
}
