import {
  normalizeUserRole,
  toAdminUserDTO,
  type AdminUserDTO,
} from "../lib/admin-user-dto.js";
import {
  type AdminUserRecord,
  toUserId,
  USER_PROJECTION,
  usersCollection,
} from "../lib/admin-user-store.js";
import { writeAuditLog } from "../lib/audit-log.js";
import { mongoose } from "../lib/db.js";
import { AppError } from "../middlewares/error.js";

/** Restores a banned account and records why it had been suspended. */
export async function unbanAdminUser(params: {
  adminId: string;
  userId: string;
}): Promise<AdminUserDTO> {
  const { adminId, userId } = params;
  const _id = toUserId(userId);
  const users = usersCollection();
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

      if (target.banned !== true) {
        throw new AppError(
          409,
          "USER_NOT_BANNED",
          "This account is not banned.",
        );
      }

      const result = await users.updateOne(
        { _id, banned: true },
        {
          $set: {
            banned: false,
            banReason: null,
            bannedAt: null,
            bannedBy: null,
          },
        },
        { session: transaction },
      );

      if (result.matchedCount === 0) {
        throw new AppError(
          409,
          "USER_NOT_BANNED",
          "This account is not banned.",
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

      await writeAuditLog(
        {
          actorId: adminId,
          action: "user.unbanned",
          targetType: "user",
          targetId: userId,
          metadata: {
            role: normalizeUserRole(target.role),
            name: target.name ?? target.email ?? null,
            previousReason: target.banReason ?? null,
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
