import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { stripe } from "@better-auth/stripe";
import { MongoClient, ObjectId } from "mongodb";
import { env } from "./env.js";
import { stripeClient } from "./stripe.js";
import { handleStripeEvent } from "../services/stripe-webhook.service.js";
import {
  BANNED_USER_CODE,
  bannedAccountMessage,
  banReasonOf,
  isAccountBanned,
} from "./account-ban.js";

const client = new MongoClient(env.MONGODB_URI!);
const db = client.db();

type BanLookup = { banned?: unknown; banReason?: unknown };

async function findBanState(userId: string): Promise<BanLookup | null> {
  if (!ObjectId.isValid(userId)) return null;

  return db
    .collection<BanLookup>("user")
    .findOne(
      { _id: new ObjectId(userId) },
      { projection: { banned: 1, banReason: 1 } },
    );
}

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: "http://localhost:5000/",
  emailAndPassword: { enabled: true },
  trustedOrigins: [env.FRONTEND_URL],
  onAPIError: {
    // Better-auth's default error page lives on the API origin. Send auth
    // failures to the frontend dashboard, which renders the ban card for
    // suspended accounts and falls back to login for unrelated errors.
    errorURL: new URL("/dashboard", env.FRONTEND_URL).toString(),
  },
  user: {
    additionalFields: {
      // Platform role. `input: false` keeps it out of sign-up/update-user
      // payloads so a client can never promote itself; only the server writes it.
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
        input: false,
      },
      // Written by staff through the admin people directory. `input: false`
      // means a suspended user cannot clear their own ban.
      banned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      banReason: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        // Banning deletes every existing session; this stops a suspended
        // account from creating a fresh one through any sign-in method.
        before: async (session) => {
          const user = await findBanState(session.userId);
          if (isAccountBanned(user)) {
            throw APIError.from("FORBIDDEN", {
              code: BANNED_USER_CODE,
              message: bannedAccountMessage(banReasonOf(user)),
            });
          }
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
  plugins: [
    stripe({
      stripeClient,
      stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET,
      createCustomerOnSignUp: true,
      // Checkout sessions are created by our course service; this plugin OWNS
      // the verified webhook and creates the Stripe customer for each learner.
      onEvent: handleStripeEvent,
    }),
  ],
});
