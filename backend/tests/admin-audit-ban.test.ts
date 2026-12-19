import { describe, expect, test } from "bun:test";
import { describeAuditEntry } from "../src/lib/audit-log-description.js";
import { toAdminAuditLogDTO } from "../src/lib/audit-log-dto.js";

describe("ban audit entries", () => {
  test("describes bans and unbans with the staff reason", () => {
    expect(
      describeAuditEntry("user.banned", {
        role: "instructor",
        reason: "Repeated harassment",
      }),
    ).toBe("Role: instructor · Reason: Repeated harassment");

    expect(
      describeAuditEntry("user.unbanned", {
        previousReason: "Repeated harassment",
      }),
    ).toBe("Previous reason: Repeated harassment");
    expect(describeAuditEntry("user.unbanned", {})).toBe(
      "Privileges restored",
    );
  });

  test("uses a stored account name as the target label for user actions", () => {
    const dto = toAdminAuditLogDTO(
      {
        _id: "entry-3",
        actorId: "admin-1",
        action: "user.banned",
        targetType: "user",
        targetId: "user-3",
        metadata: { name: "Grace Hopper", reason: "Spam" },
        createdAt: new Date("2026-01-02T03:04:05.000Z"),
      },
      { actor: null, targetLabel: null },
    );

    expect(dto.actionLabel).toBe("User banned");
    expect(dto.targetLabel).toBe("Grace Hopper");
    expect(dto.detail).toBe("Reason: Spam");
  });
});
