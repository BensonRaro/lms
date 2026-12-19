import { writeAuditLog } from "../lib/audit-log.js";
import { mongoose } from "../lib/db.js";
import { AppError } from "../middlewares/error.js";
import {
  InstructorProfile,
  type InstructorProfileDoc,
} from "../models/instructor-profile.model.js";
import type { InstructorProfileUpdateInput } from "../validators/instructor.validator.js";

export type InstructorProfileDTO = {
  headline: string;
  bio: string;
  expertise: string[];
  experienceYears: number;
  status: "active";
  createdAt: string;
  updatedAt: string;
};

type ProfileDocument = InstructorProfileDoc & {
  createdAt?: Date;
  updatedAt?: Date;
};

/** Maps the stored profile to the public shape; no internal fields (userId) leak. */
export function toInstructorProfileDTO(
  doc: ProfileDocument,
): InstructorProfileDTO {
  return {
    headline: doc.headline,
    bio: doc.bio,
    expertise: doc.expertise,
    experienceYears: doc.experienceYears,
    status: "active",
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
    updatedAt: (doc.updatedAt ?? new Date()).toISOString(),
  };
}

/** Returns the signed-in user's instructor profile, or null before onboarding. */
export async function getInstructorProfile(
  userId: string,
): Promise<InstructorProfileDTO | null> {
  const doc = await InstructorProfile.findOne({ userId }).lean();
  return doc ? toInstructorProfileDTO(doc as ProfileDocument) : null;
}

function sameTopics(left: string[], right: string[]) {
  return (
    left.length === right.length &&
    left.every((topic, index) => topic === right[index])
  );
}

type Change = { from: unknown; to: unknown };

/**
 * Updates — or creates, for an instructor whose profile is missing — the
 * caller's own profile. Every write is scoped to `userId` from the session and
 * recorded in the audit log in the same transaction.
 */
export async function updateInstructorProfile(
  userId: string,
  input: InstructorProfileUpdateInput,
): Promise<InstructorProfileDTO> {
  const session = await mongoose.startSession();
  let result: ProfileDocument | null = null;

  try {
    await session.withTransaction(async () => {
      const existing = await InstructorProfile.findOne({ userId })
        .session(session)
        .lean<ProfileDocument>();

      const next = {
        headline: input.headline.trim(),
        bio: input.bio.trim(),
        expertise: input.expertise,
        experienceYears: input.experienceYears,
      };

      const changes: Record<string, Change> = {};
      if (existing) {
        if (existing.headline !== next.headline) {
          changes.headline = { from: existing.headline, to: next.headline };
        }
        if (existing.bio !== next.bio) {
          changes.bio = { from: existing.bio, to: next.bio };
        }
        if (!sameTopics(existing.expertise, next.expertise)) {
          changes.expertise = { from: existing.expertise, to: next.expertise };
        }
        if (existing.experienceYears !== next.experienceYears) {
          changes.experienceYears = {
            from: existing.experienceYears,
            to: next.experienceYears,
          };
        }
      }

      if (existing && Object.keys(changes).length === 0) {
        result = existing;
        return;
      }

      const updated = await InstructorProfile.findOneAndUpdate(
        { userId },
        {
          $set: {
            ...next,
            status: "active",
          },
        },
        {
          upsert: true,
          new: true,
          session,
          setDefaultsOnInsert: true,
        },
      ).lean<ProfileDocument>();

      if (!updated) {
        throw new AppError(
          500,
          "PROFILE_WRITE_FAILED",
          "Could not save your profile.",
        );
      }

      result = updated;

      await writeAuditLog(
        {
          actorId: userId,
          action: existing
            ? "instructor.profile_updated"
            : "instructor.profile_created",
          targetType: "instructor_profile",
          targetId: userId,
          metadata: existing ? { changes } : { headline: next.headline },
        },
        session,
      );
    });

    if (!result) {
      throw new AppError(
        500,
        "PROFILE_WRITE_FAILED",
        "Could not save your profile.",
      );
    }

    return toInstructorProfileDTO(result);
  } finally {
    await session.endSession();
  }
}
