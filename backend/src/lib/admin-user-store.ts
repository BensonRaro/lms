import type { Types } from "mongoose";
import { mongoose } from "./db.js";
import type { AuthUserRecord } from "./admin-user-dto.js";
import { AppError } from "../middlewares/error.js";

export const USER_COLLECTION = "user";
export const SESSION_COLLECTION = "session";

/** Only the columns the directory renders; auth secrets live elsewhere. */
export const USER_PROJECTION = {
  _id: 1,
  name: 1,
  email: 1,
  image: 1,
  role: 1,
  banned: 1,
  banReason: 1,
  bannedAt: 1,
  createdAt: 1,
} as const;

export type AdminUserRecord = Omit<AuthUserRecord, "_id" | "bannedAt"> & {
  _id: Types.ObjectId;
  bannedAt?: Date | null;
};

/** better-auth owns `user`; staff code reads and writes it natively. */
export function usersCollection() {
  return mongoose.connection
    .getClient()
    .db()
    .collection<AdminUserRecord>(USER_COLLECTION);
}

/** Parses a user id param; malformed ids are indistinguishable from missing. */
export function toUserId(userId: string) {
  const { ObjectId } = mongoose.mongo;
  if (!ObjectId.isValid(userId)) {
    throw new AppError(404, "USER_NOT_FOUND", "This account could not be found.");
  }
  return new ObjectId(userId);
}
