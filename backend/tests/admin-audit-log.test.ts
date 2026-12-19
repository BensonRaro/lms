import { describe, expect, test } from "bun:test";
import {
  auditActionLabel,
  auditCategoryFor,
  summarizeAuditCategories,
  toAdminAuditLogDTO,
  type AuditLogRecord,
} from "../src/lib/audit-log-dto.js";
import { describeAuditEntry } from "../src/lib/audit-log-description.js";
import { auditLogFilter } from "../src/lib/audit-log-query.js";
import { adminAuditLogQuerySchema } from "../src/validators/admin.validator.js";

describe("adminAuditLogQuerySchema", () => {
  test("fills category and paging defaults", () => {
    expect(adminAuditLogQuerySchema.parse({})).toEqual({
      category: "all",
      page: 1,
      pageSize: 10,
    });
  });

  test("rejects unknown categories, oversized pages and extra keys", () => {
    const schema = adminAuditLogQuerySchema;
    expect(schema.safeParse({ category: "secrets" }).success).toBe(false);
    expect(schema.safeParse({ pageSize: 51 }).success).toBe(false);
    expect(schema.safeParse({ actorId: "x" }).success).toBe(false);
  });
});

describe("auditLogFilter", () => {
  test("leaves all actions when unfiltered", () => {
    expect(auditLogFilter("all")).toEqual({});
  });

  test("narrows to the fixed action group for a category", () => {
    const purchases = auditLogFilter("purchases") as { action?: { $in?: string[] } };
    expect(purchases.action?.$in).toEqual(["course.purchased"]);

    const courses = auditLogFilter("courses") as { action?: { $in?: string[] } };
    expect(courses.action?.$in).toContain("course.approved");
    expect(courses.action?.$in).not.toContain("course.purchased");
  });
});

describe("audit entry labels and categories", () => {
  test("maps known actions and humanizes unknown future actions", () => {
    expect(auditActionLabel("course.approved")).toBe("Course approved");
    expect(auditActionLabel("enrollment.refunded_partial")).toBe(
      "Enrollment refunded partial",
    );
  });

  test("classifies actions into summary categories", () => {
    expect(auditCategoryFor("course.deleted")).toBe("courses");
    expect(auditCategoryFor("course.purchased")).toBe("purchases");
    expect(auditCategoryFor("instructor.profile_updated")).toBe("accounts");
    expect(auditCategoryFor("user.banned")).toBe("accounts");
    expect(auditCategoryFor("user.unbanned")).toBe("accounts");
    expect(auditCategoryFor("something.else")).toBe("other");
  });
});

describe("describeAuditEntry", () => {
  test("describes course submission and deletion metadata", () => {
    expect(
      describeAuditEntry("course.submitted", {
        title: "Course",
        sectionCount: 2,
        lessonCount: 1,
      }),
    ).toBe("2 sections · 1 lesson");
    expect(
      describeAuditEntry("course.deleted", {
        lessonCount: 3,
        status: "in_review",
      }),
    ).toBe("3 lessons · Status was in review");
  });

  test("shows the rejection reason", () => {
    expect(
      describeAuditEntry("course.rejected", {
        title: "Course",
        reason: "  Add written notes beneath both videos.  ",
      }),
    ).toBe("Add written notes beneath both videos.");
  });

  test("formats a purchase without touching the payment session id", () => {
    const detail = describeAuditEntry("course.purchased", {
      amountCents: 4999,
      currency: "usd",
      stripeSessionId: "cs_test_secret_value",
    });

    expect(detail).toBe("Paid 49.99 USD");
    expect(detail).not.toContain("cs_test");
  });

  test("summarizes onboarding and profile changes safely", () => {
    const onboarded = describeAuditEntry("instructor.onboarded", {
      expertise: ["React", "TypeScript"],
      experienceYears: 4,
      previousRole: "student",
    });
    expect(onboarded).toBe(
      "Expertise: React, TypeScript · 4 years experience · Role: student → instructor",
    );

    expect(
      describeAuditEntry("instructor.profile_updated", {
        changes: {
          headline: { from: "Old", to: "New" },
          bio: { from: "a".repeat(500), to: "b".repeat(500) },
        },
      }),
    ).toBe("Headline: Old → New · Bio updated");
  });

  test("handles malformed or unknown metadata without throwing", () => {
    expect(describeAuditEntry("course.approved", null)).toBeNull();
    expect(describeAuditEntry("course.purchased", { amountCents: "x" })).toBeNull();
    expect(describeAuditEntry("unknown.event", { secret: "x" })).toBeNull();
    expect(describeAuditEntry("instructor.profile_updated", "bad")).toBeNull();
  });
});

describe("toAdminAuditLogDTO", () => {
  test("maps the row, resolves names, and drops raw metadata", () => {
    const record = {
      _id: "entry-1",
      actorId: "user-1",
      action: "course.rejected",
      targetType: "course",
      targetId: "course-1",
      metadata: {
        title: "Stored title",
        reason: "Add written notes.",
        stripeSessionId: "cs_test_secret",
      },
      createdAt: new Date("2026-01-02T03:04:05.000Z"),
    } as AuditLogRecord;

    const dto = toAdminAuditLogDTO(record, {
      actor: { name: "Ada Admin", email: "ada@example.com" },
      targetLabel: "Fallback title",
    });

    expect(dto).toEqual({
      id: "entry-1",
      action: "course.rejected",
      actionLabel: "Course rejected",
      category: "courses",
      actor: { id: "user-1", name: "Ada Admin", email: "ada@example.com" },
      targetType: "course",
      targetId: "course-1",
      targetLabel: "Stored title",
      detail: "Add written notes.",
      createdAt: "2026-01-02T03:04:05.000Z",
    });
    expect(JSON.stringify(dto)).not.toContain("cs_test_secret");
  });

  test("falls back to the resolved target label and unknown actor", () => {
    const dto = toAdminAuditLogDTO(
      {
        _id: "entry-2",
        actorId: "gone",
        action: "course.purchased",
        targetType: "course",
        targetId: "course-2",
        metadata: { amountCents: 5000, currency: "usd" },
        createdAt: "not-a-date",
      },
      { actor: null, targetLabel: "Course Two" },
    );

    expect(dto.targetLabel).toBe("Course Two");
    expect(dto.actor).toEqual({ id: "gone", name: null, email: null });
    expect(dto.createdAt).toBeNull();
  });
});

describe("summarizeAuditCategories", () => {
  test("totals known categories and ignores unknown ones in the cards", () => {
    expect(
      summarizeAuditCategories([
        { _id: "course.approved", count: 3 },
        { _id: "instructor.onboarded", count: 2 },
        { _id: "course.purchased", count: 4 },
        { _id: "future.event", count: 5 },
      ]),
    ).toEqual({
      total: 14,
      courses: 3,
      accounts: 2,
      purchases: 4,
    });
  });
});
