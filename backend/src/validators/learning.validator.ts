import { z } from "zod";
import { MAX_MEDIA_MS } from "../lib/learning-progress.js";

/** Mongo ObjectId as a string, rejected before it reaches a query. */
export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid id.");

/**
 * Heartbeat body. `beat` is a client sequence number; the server only accepts
 * a value newer than the stored one. Position and duration are clamped and
 * completion is derived on the server, never trusted from the client.
 */
export const lessonProgressSchema = z
  .object({
    positionMs: z.number().int().min(0).max(MAX_MEDIA_MS),
    durationMs: z.number().int().min(0).max(MAX_MEDIA_MS),
    beat: z.number().int().min(0).max(1_000_000_000),
    /** Optional early completion (the player sends it when the video ends). */
    completed: z.boolean().optional(),
  })
  .strict();

export type LessonProgressInput = z.infer<typeof lessonProgressSchema>;
