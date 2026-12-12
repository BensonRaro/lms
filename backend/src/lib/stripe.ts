import Stripe from "stripe";
import { env } from "./env.js";

/**
 * The single Stripe client for the server. The Better Auth Stripe plugin uses
 * it for customer creation and webhook verification, and checkout reuses it so
 * every call is billed to the same account.
 */
export const stripeClient = new Stripe(env.STRIPE_SECRET_KEY);
