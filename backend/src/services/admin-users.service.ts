import {
  summarizeUserRoles,
  toAdminUserDTO,
  type AdminPeoplePageDTO,
  type AuthUserRecord,
} from "../lib/admin-user-dto.js";
import {
  USER_COLLECTION,
  USER_PROJECTION,
  usersCollection,
} from "../lib/admin-user-store.js";
import { mongoose } from "../lib/db.js";
import { adminPeopleFilter } from "../lib/people-query.js";
import type { AdminPeopleQuery } from "../validators/admin.validator.js";

/**
 * Paged account directory for staff. better-auth owns the `user` collection,
 * so it is read through the shared native connection with an explicit
 * projection and mapped to DTOs. Summary totals are unfiltered so the cards
 * always describe the whole platform.
 */
export async function listAdminPeople(
  query: AdminPeopleQuery,
): Promise<AdminPeoplePageDTO> {
  const users = mongoose.connection
    .getClient()
    .db()
    .collection<AuthUserRecord>(USER_COLLECTION);
  const filter = adminPeopleFilter(query);
  const skip = (query.page - 1) * query.pageSize;

  const [docs, total, roleRows] = await Promise.all([
    users
      .find(filter, { projection: USER_PROJECTION })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.pageSize)
      .toArray(),
    users.countDocuments(filter),
    users
      .aggregate<{ _id: string | null; count: number }>([
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  return {
    items: docs.map((doc) => toAdminUserDTO(doc as AuthUserRecord)),
    total,
    page: query.page,
    pageSize: query.pageSize,
    summary: summarizeUserRoles(roleRows),
  };
}
