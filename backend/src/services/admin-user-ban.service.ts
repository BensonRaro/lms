import {
  normalizeUserRole,
  toAdminUserDTO,
  type AdminUserDTO,
} from "../lib/admin-user-dto.js";
import {
  SESSION_COLLECTION,
  type AdminUserRecord,
  toUserId,
  USER_PROJECTION,
  usersCollection,
} from "../lib/admin-user-store.js";
import { writeAuditLog } from "../lib/audit-log.js";
import { mongoose } from "../lib/db.js";
import { AppError } from "../middlewares/error.js";

/**
 * Suspends an account: marks it banned with the staff reason, deletes every
 * session so active tabs lose access immediately, and records the change in
 * the same transaction. The stored role is kept so unbanning restores it.
 */
export async function banAdminUser(params: {
  adminId: string;
  userId: string;
  reason: string;
}): Promise<AdminUserDTO> {
  const { adminId, userId, reason } = params;

  if (adminId === userId) {
    throw new AppError(
      400,
      "CANNOT_BAN_SELF",
      "You cannot ban your own account.",
    );
  }

  const _id = toUserId(userId);
  const users = usersCollection();
  const sessions = mongoose.connection
    .getClient()
    .db()
    .collection(SESSION_COLLECTION);
  const transaction = await mongoose.startSession();
  let updated: AdminUserRecord | null = null;

  try {
    await transaction.withTransaction(async () => {
      const target = await users.findOne(
        { _id },
        { projection: USER_PROJECTION, session: transaction },
      );

      if (!target) {
        throw new AppError(404, "USER_NOT_FOUND", "This account could not be found.");
      }

      if (target.banned === true) {
        throw new AppError(
          409,
          "USER_ALREADY_BANNED",
          "This account is already banned.",
        );
      }

      const result = await users.updateOne(
        { _id, banned: { $ne: true } },
        {
          $set: {
            banned: true,
            banReason: reason,
            bannedAt: new Date(),
            bannedBy: adminId,
          },
        },
        { session: transaction },
      );

      if (result.matchedCount === 0) {
        throw new AppError(
          409,
          "USER_ALREADY_BANNED",
          "This account is already banned.",
        );
      }

      updated = await users.findOne(
        { _id },
        { projection: USER_PROJECTION, session: transaction },
      );

      if (!updated) {
        throw new AppError(
          500,
          "USER_WRITE_FAILED",
          "Could not update this account.",
        );
      }

      await sessions.deleteMany(
        { userId: String(target._id) },
        { session: transaction },
      );

      await writeAuditLog(
        {
          actorId: adminId,
          action: "user.banned",
          targetType: "user",
          targetId: userId,
          metadata: {
            reason,
            role: normalizeUserRole(target.role),
            name: target.name ?? target.email ?? null,
          },
        },
        transaction,
      );
    });

    if (!updated) {
      throw new AppError(
        500,
        "USER_WRITE_FAILED",
        "Could not update this account.",
      );
    }

    return toAdminUserDTO(updated);
  } finally {
    await transaction.endSession();
  }
}
