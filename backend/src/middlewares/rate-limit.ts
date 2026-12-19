import { ipKeyGenerator, rateLimit, type Options } from "express-rate-limit";
import type { Request, Response } from "express";
import type { AppSession } from "./auth.js";

const SECOND_MS = 1_000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;

/** Bound on a single preset; every limiter is created through this factory. */
type LimiterConfig = Pick<Options, "windowMs" | "limit"> &
  Partial<Pick<Options, "skipSuccessfulRequests" | "skipFailedRequests">>;

/**
 * Identifies the caller for the hit counter. Signed-in calls bucket by user id
 * (set by `requireAuth`); everything else falls back to the IPv6-safe IP helper.
 * Returning a raw IPv6 address would let a client rotate addresses in its own
 * subnet, so the helper masks it.
 */
function clientKey(req: Request, res: Response) {
  const session = res.locals.session as AppSession | undefined;

  if (session?.user.id) return `user:${session.user.id}`;

  return req.ip ? ipKeyGenerator(req.ip, 56) : "unknown";
}

/**
 * One factory so every limiter shares the same headers, error shape and key.
 * `standardHeaders: draft-7` adds `RateLimit`/`RateLimit-Policy` and a
 * `Retry-After` on blocked requests; the legacy `X-RateLimit-*` headers stay off.
 */
export function createLimiter({
  windowMs,
  limit,
  skipSuccessfulRequests,
  skipFailedRequests,
}: LimiterConfig) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    keyGenerator: clientKey,
    skipSuccessfulRequests,
    skipFailedRequests,
    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests. Please slow down and try again shortly.",
        },
      });
    },
  });
}

/** Default for every `/api` call: generous enough for normal browsing. */
export const apiLimiter = createLimiter({
  windowMs: 15 * MINUTE_MS,
  limit: 300,
});

/**
 * Playback progress heartbeats (every 15s) plus pause/complete saves. The
 * window is short so a stuck client recovers quickly, and the cap is well above
 * what one tab can send.
 */
export const progressLimiter = createLimiter({
  windowMs: MINUTE_MS,
  limit: 60,
});

/** Learner-authored posts: comments and course ratings. */
export const qaPostLimiter = createLimiter({
  windowMs: 10 * MINUTE_MS,
  limit: 20,
});

/**
 * Certificate issuance is idempotent, but each attempt can touch the course,
 * enrollment, progress and certificate collections; keep retries bounded.
 */
export const certificateLimiter = createLimiter({
  windowMs: 10 * MINUTE_MS,
  limit: 10,
});

/** Signed Cloudinary upload parameters; each call grants write access. */
export const uploadSignLimiter = createLimiter({
  windowMs: HOUR_MS,
  // One sign per asset, so a large course built in one sitting still fits.
  limit: 60,
});

/**
 * Stripe Checkout session creation. Each call reaches the payment provider and
 * creates a payable session, so retries are capped well below the API preset.
 */
export const checkoutLimiter = createLimiter({
  windowMs: 15 * MINUTE_MS,
  limit: 15,
});

/** Sensitive staff actions such as banning accounts stay rare and auditable. */
export const adminActionLimiter = createLimiter({
  windowMs: 15 * MINUTE_MS,
  limit: 30,
});

// `/api/auth/*` is not wrapped here: better-auth owns its own limits for
// sign-in, sign-up and password reset, and double-wrapping would count each
// auth request twice.
