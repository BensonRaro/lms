import { describe, expect, test } from "bun:test";
import {
  ACCOUNT_BANNED_CODE,
  BANNED_USER_CODE,
  banReasonOf,
  bannedAccountMessage,
  isAccountBanned,
} from "../src/lib/account-ban.js";
import { banAdminUser } from "../src/services/admin-user-ban.service.js";
import { unbanAdminUser } from "../src/services/admin-user-unban.service.js";
import {
  BAN_REASON_MAX,
  BAN_REASON_MIN,
  banUserSchema,
} from "../src/validators/admin.validator.js";

describe("account ban helpers", () => {
  test("only a stored true counts as banned", () => {
    expect(isAccountBanned({ banned: true })).toBe(true);
    expect(isAccountBanned({ banned: false })).toBe(false);
    expect(isAccountBanned({})).toBe(false);
    expect(isAccountBanned(null)).toBe(false);
    expect(isAccountBanned("banned")).toBe(false);
  });

  test("trims stored ban reasons and ignores blanks", () => {
    expect(banReasonOf({ banReason: "  Spam  " })).toBe("Spam");
    expect(banReasonOf({ banReason: "   " })).toBeNull();
    expect(banReasonOf({})).toBeNull();
    expect(banReasonOf(undefined)).toBeNull();
  });

  test("builds a suspended-account message with or without a reason", () => {
    expect(bannedAccountMessage("Spam")).toBe(
      "Your account has been suspended. Reason: Spam",
    );
    expect(bannedAccountMessage(null)).toContain("Contact support");
    expect(ACCOUNT_BANNED_CODE).toBe("ACCOUNT_BANNED");
    expect(BANNED_USER_CODE).toBe("BANNED_USER");
  });
});

describe("banUserSchema", () => {
  test("trims a valid reason", () => {
    expect(banUserSchema.parse({ reason: "  Repeated harassment  " })).toEqual({
      reason: "Repeated harassment",
    });
  });

  test("requires a meaningful reason and rejects extra keys", () => {
    expect(banUserSchema.safeParse({ reason: "short" }).success).toBe(false);
    expect(banUserSchema.safeParse({ reason: "          " }).success).toBe(
      false,
    );
    expect(
      banUserSchema.safeParse({ reason: "x".repeat(BAN_REASON_MIN - 1) })
        .success,
    ).toBe(false);
    expect(
      banUserSchema.safeParse({ reason: "x".repeat(BAN_REASON_MAX + 1) })
        .success,
    ).toBe(false);
    expect(
      banUserSchema.safeParse({
        reason: "Repeated harassment",
        userId: "someone-else",
      }).success,
    ).toBe(false);
  });
});

describe("ban service guards", () => {
  test("staff cannot ban their own account", async () => {
    await expect(
      banAdminUser({
        adminId: "user-1",
        userId: "user-1",
        reason: "Repeated harassment",
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "CANNOT_BAN_SELF",
    });
  });

  test("malformed or unknown ids fail as not found without opening a transaction", async () => {
    await expect(
      banAdminUser({
        adminId: "admin-1",
        userId: "not-an-object-id",
        reason: "Repeated harassment",
      }),
    ).rejects.toMatchObject({ statusCode: 404, code: "USER_NOT_FOUND" });

    await expect(
      unbanAdminUser({ adminId: "admin-1", userId: "not-an-object-id" }),
    ).rejects.toMatchObject({ statusCode: 404, code: "USER_NOT_FOUND" });
  });
});
