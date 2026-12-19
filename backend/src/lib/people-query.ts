import type { Filter } from "mongodb";
import type { AdminPeopleQuery } from "../validators/admin.validator.js";
import type { AuthUserRecord } from "./admin-user-dto.js";
import { escapeRegex } from "./course-query.js";

/**
 * Builds the native Mongo filter for the people directory from validated query
 * fields only, so operator payloads can never reach the collection query.
 */
export function adminPeopleFilter(
  query: Pick<AdminPeopleQuery, "q" | "role">,
): Filter<AuthUserRecord> {
  const clauses: Filter<AuthUserRecord>[] = [];

  if (query.role === "student") {
    // Accounts created before roles were stored are learners too.
    clauses.push({ role: { $nin: ["instructor", "admin", "superadmin"] } });
  } else if (query.role !== "all") {
    clauses.push({ role: query.role });
  }

  const term = query.q?.trim();
  if (term) {
    const pattern = new RegExp(escapeRegex(term), "i");
    clauses.push({ $or: [{ name: pattern }, { email: pattern }] });
  }

  const single = clauses[0];
  if (!single) return {};
  return clauses.length === 1 ? single : { $and: clauses };
}
