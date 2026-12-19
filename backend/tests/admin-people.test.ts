import { describe, expect, test } from "bun:test";
import {
  normalizeUserRole,
  summarizeUserRoles,
  toAdminUserDTO,
  type AuthUserRecord,
} from "../src/lib/admin-user-dto.js";
import { adminPeopleFilter } from "../src/lib/people-query.js";
import { adminPeopleQuerySchema } from "../src/validators/admin.validator.js";

describe("adminPeopleQuerySchema", () => {
  test("fills defaults for an empty query", () => {
    expect(adminPeopleQuerySchema.parse({})).toEqual({
      role: "all",
      page: 1,
      pageSize: 10,
    });
  });

  test("trims the search term and coerces paging", () => {
    expect(
      adminPeopleQuerySchema.parse({
        q: "  ada@example.com ",
        role: "instructor",
        page: "2",
        pageSize: "25",
      }),
    ).toEqual({
      q: "ada@example.com",
      role: "instructor",
      page: 2,
      pageSize: 25,
    });
  });

  test("rejects unknown roles, oversized pages and extra keys", () => {
    expect(adminPeopleQuerySchema.safeParse({ role: "owner" }).success).toBe(
      false,
    );
    expect(adminPeopleQuerySchema.safeParse({ pageSize: 51 }).success).toBe(
      false,
    );
    expect(
      adminPeopleQuerySchema.safeParse({ email: "a@b.co" }).success,
    ).toBe(false);
  });
});

describe("adminPeopleFilter", () => {
  test("treats accounts without a stored role as learners", () => {
    expect(adminPeopleFilter({ role: "student" })).toEqual({
      role: { $nin: ["instructor", "admin", "superadmin"] },
    });
  });

  test("matches a specific role exactly and leaves all unfiltered", () => {
    expect(adminPeopleFilter({ role: "admin" })).toEqual({ role: "admin" });
    expect(adminPeopleFilter({ role: "all" })).toEqual({});
  });

  test("escapes search input so it matches literally", () => {
    const filter = adminPeopleFilter({ role: "all", q: "ada.lovelace+1" });
    const or = (filter as { $or?: { name?: RegExp }[] }).$or;

    expect(or?.[0]?.name?.source).toBe("ada\\.lovelace\\+1");
    expect(or?.[0]?.name?.test("ADA.lovelace+1@example.com")).toBe(true);
    expect(or?.[0]?.name?.test("adaXlovelaceX1@example.com")).toBe(false);
  });

  test("combines a role with search using $and", () => {
    const filter = adminPeopleFilter({ role: "instructor", q: "sam" });

    expect(Array.isArray((filter as { $and?: unknown[] }).$and)).toBe(true);
    expect((filter as { $and?: unknown[] }).$and).toHaveLength(2);
  });
});

describe("admin user DTOs", () => {
  test("normalizes missing and unknown roles to student", () => {
    expect(normalizeUserRole(undefined)).toBe("student");
    expect(normalizeUserRole(null)).toBe("student");
    expect(normalizeUserRole("owner")).toBe("student");
    expect(normalizeUserRole("superadmin")).toBe("superadmin");
  });

  test("maps an account without leaking extra auth fields", () => {
    const record = {
      _id: "user-1",
      name: "  Ada Lovelace ",
      email: " ada@example.com ",
      image: null,
      role: "instructor",
      createdAt: new Date("2026-02-03T04:05:06.000Z"),
      passwordHash: "secret",
      stripeCustomerId: "cus_123",
    } as unknown as AuthUserRecord;

    const dto = toAdminUserDTO(record);

    expect(dto).toEqual({
      id: "user-1",
      name: "Ada Lovelace",
      email: "ada@example.com",
      image: null,
      role: "instructor",
      banned: false,
      banReason: null,
      bannedAt: null,
      createdAt: "2026-02-03T04:05:06.000Z",
    });
    expect(Object.keys(dto).sort()).toEqual([
      "banReason",
      "banned",
      "bannedAt",
      "createdAt",
      "email",
      "id",
      "image",
      "name",
      "role",
    ]);
  });

  test("maps an active ban with reason and timestamp", () => {
    const dto = toAdminUserDTO({
      _id: "user-3",
      name: "Grace Hopper",
      email: "grace@example.com",
      role: "student",
      banned: true,
      banReason: "  Chargeback fraud  ",
      bannedAt: new Date("2026-03-04T05:06:07.000Z"),
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    expect(dto.banned).toBe(true);
    expect(dto.banReason).toBe("Chargeback fraud");
    expect(dto.bannedAt).toBe("2026-03-04T05:06:07.000Z");
  });

  test("ignores leftover ban fields while an account is active", () => {
    const dto = toAdminUserDTO({
      _id: "user-4",
      email: "active@example.com",
      banned: false,
      banReason: "Old reason",
      bannedAt: new Date("2026-03-04T05:06:07.000Z"),
    });

    expect(dto.banned).toBe(false);
    expect(dto.banReason).toBeNull();
    expect(dto.bannedAt).toBeNull();
  });

  test("falls back to the email and tolerates an invalid date", () => {
    const dto = toAdminUserDTO({
      _id: "user-2",
      email: "learner@example.com",
      createdAt: "not-a-date",
    });

    expect(dto.name).toBe("learner@example.com");
    expect(dto.role).toBe("student");
    expect(dto.createdAt).toBeNull();
  });

  test("summarizes grouped role rows including legacy null roles", () => {
    expect(
      summarizeUserRoles([
        { _id: "student", count: 4 },
        { _id: null, count: 2 },
        { _id: "instructor", count: 3 },
        { _id: "admin", count: 1 },
        { _id: "superadmin", count: 1 },
      ]),
    ).toEqual({
      total: 11,
      students: 6,
      instructors: 3,
      admins: 1,
      superadmins: 1,
    });
  });
});
