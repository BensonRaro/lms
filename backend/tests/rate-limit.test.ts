import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import type { Server } from "node:http";
import express from "express";
import { createLimiter } from "../src/middlewares/rate-limit.js";

let server: Server | undefined;
let baseUrl = "";

beforeAll(async () => {
  const app = express();

  app.get(
    "/limited",
    createLimiter({ windowMs: 60_000, limit: 2 }),
    (_req, res) => {
      res.json({ ok: true });
    },
  );

  // Simulates `requireAuth` setting the session before the limiter runs.
  app.get(
    "/user",
    (req, res, next) => {
      res.locals.session = {
        user: { id: String(req.headers["x-user"] ?? "guest") },
      };
      next();
    },
    createLimiter({ windowMs: 60_000, limit: 2 }),
    (_req, res) => {
      res.json({ ok: true });
    },
  );

  app.get(
    "/headers",
    createLimiter({ windowMs: 60_000, limit: 5 }),
    (_req, res) => {
      res.json({ ok: true });
    },
  );

  server = await new Promise<Server>((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });

  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("The test server did not bind to a port.");
  }

  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(() => {
  server?.close();
});

describe("createLimiter", () => {
  test(
    "allows the configured number of calls, then returns the shared error shape",
    async () => {
      const first = await fetch(`${baseUrl}/limited`);
      const second = await fetch(`${baseUrl}/limited`);
      const third = await fetch(`${baseUrl}/limited`);

      expect([first.status, second.status]).toEqual([200, 200]);
      expect(third.status).toBe(429);
      expect(await third.json()).toEqual({
        error: {
          code: "RATE_LIMITED",
          message: expect.any(String),
        },
      });
    },
    20_000,
  );

  test(
    "sends Retry-After when blocked and draft-7 headers, never legacy ones",
    async () => {
      const response = await fetch(`${baseUrl}/limited`);

      expect(response.status).toBe(429);
      expect(response.headers.get("retry-after")).not.toBeNull();
      expect(response.headers.get("ratelimit")).not.toBeNull();
      expect(response.headers.get("x-ratelimit-limit")).toBeNull();
    },
    20_000,
  );

  test(
    "advertises the policy on allowed responses too",
    async () => {
      const response = await fetch(`${baseUrl}/headers`);

      expect(response.status).toBe(200);
      expect(response.headers.get("ratelimit")).not.toBeNull();
      expect(response.headers.get("ratelimit-policy")).not.toBeNull();
    },
    20_000,
  );

  test(
    "keys signed-in callers by user id, not by their shared IP",
    async () => {
      const call = (user: string) =>
        fetch(`${baseUrl}/user`, { headers: { "x-user": user } });

      expect((await call("alice")).status).toBe(200);
      expect((await call("alice")).status).toBe(200);
      expect((await call("alice")).status).toBe(429);

      // Bob shares Alice's IP but has his own budget.
      expect((await call("bob")).status).toBe(200);
    },
    20_000,
  );
});
