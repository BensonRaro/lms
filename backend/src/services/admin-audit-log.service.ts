import type { Types } from "mongoose";
import {
  summarizeAuditCategories,
  toAdminAuditLogDTO,
  type AdminAuditLogPageDTO,
  type AuditLogRecord,
} from "../lib/audit-log-dto.js";
import { auditLogFilter } from "../lib/audit-log-query.js";
import { mongoose } from "../lib/db.js";
import type { AdminAuditLogQuery } from "../validators/admin.validator.js";
import { AuditLog } from "../models/audit-log.model.js";
import { Course } from "../models/course.model.js";

type ActorRecord = {
  _id: Types.ObjectId;
  name?: string | null;
  email?: string | null;
};

type ResolvedUser = { name: string | null; email: string | null };

function validObjectId(value: string) {
  return mongoose.mongo.ObjectId.isValid(value);
}

/**
 * Batch-resolves the accounts referenced by this page: actors for every entry
 * and users targeted directly by account actions. Course targets are resolved
 * separately so instructor names and course titles stay out of N+1 queries.
 */
async function loadReferencedUsers(records: AuditLogRecord[]) {
  const ids = new Set<string>();
  for (const record of records) {
    ids.add(record.actorId);
    if (record.targetType !== "course") ids.add(record.targetId);
  }

  const objectIds = [...ids]
    .filter(validObjectId)
    .map((id) => new mongoose.mongo.ObjectId(id));

  const map = new Map<string, ResolvedUser>();
  if (objectIds.length === 0) return map;

  const docs = await mongoose.connection
    .getClient()
    .db()
    .collection<ActorRecord>("user")
    .find(
      { _id: { $in: objectIds } },
      { projection: { name: 1, email: 1 } },
    )
    .toArray();

  for (const doc of docs) {
    map.set(String(doc._id), {
      name: doc.name?.trim() || null,
      email: doc.email?.trim() || null,
    });
  }

  return map;
}

async function loadCourseTitles(records: AuditLogRecord[]) {
  const ids = new Set<string>();
  for (const record of records) {
    if (record.targetType === "course" && validObjectId(record.targetId)) {
      ids.add(record.targetId);
    }
  }

  const map = new Map<string, string>();
  if (ids.size === 0) return map;

  const docs = await Course.find({
    _id: {
      $in: [...ids].map((id) => new mongoose.mongo.ObjectId(id)),
    },
  })
    .select({ title: 1 })
    .lean<{ _id: unknown; title: string }[]>();

  for (const doc of docs) map.set(String(doc._id), doc.title);
  return map;
}

/**
 * Paged append-only audit trail for staff, newest first. Entries are mapped to
 * DTOs: known metadata fields become a readable detail line while raw metadata
 * (payment session ids, changed-field payloads) never leaves the server.
 * Summary totals are unfiltered so the cards describe the whole log.
 */
export async function listAdminAuditLogs(
  query: AdminAuditLogQuery,
): Promise<AdminAuditLogPageDTO> {
  const filter = auditLogFilter(query.category);
  const skip = (query.page - 1) * query.pageSize;

  const [records, total, actionRows] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.pageSize)
      .lean<AuditLogRecord[]>(),
    AuditLog.countDocuments(filter),
    AuditLog.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$action", count: { $sum: 1 } } },
    ]),
  ]);

  const [users, courseTitles] = await Promise.all([
    loadReferencedUsers(records),
    loadCourseTitles(records),
  ]);

  const items = records.map((record) => {
    const actor = users.get(record.actorId) ?? null;
    const targetLabel =
      record.targetType === "course"
        ? (courseTitles.get(record.targetId) ?? null)
        : (users.get(record.targetId)?.name ?? null);

    return toAdminAuditLogDTO(record, { actor, targetLabel });
  });

  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    summary: summarizeAuditCategories(actionRows),
  };
}
