import { describe, expect, test } from "bun:test";
import {
  TOP_RATED_LIMIT_DEFAULT,
  TOP_RATED_LIMIT_MAX,
  topRatedQuerySchema,
} from "../src/validators/course-list.validator.js";

describe("topRatedQuerySchema", () => {
  test("defaults to the home page shelf size", () => {
    expect(topRatedQuerySchema.parse({})).toEqual({
      limit: TOP_RATED_LIMIT_DEFAULT,
    });
  });

  test("coerces the query-string limit", () => {
    expect(topRatedQuerySchema.parse({ limit: "6" })).toEqual({ limit: 6 });
  });

  test("accepts the cap and rejects anything past it", () => {
    expect(
      topRatedQuerySchema.safeParse({ limit: String(TOP_RATED_LIMIT_MAX) })
        .success,
    ).toBe(true);
    expect(
      topRatedQuerySchema.safeParse({ limit: String(TOP_RATED_LIMIT_MAX + 1) })
        .success,
    ).toBe(false);
  });

  test("rejects zero, negative and fractional limits", () => {
    expect(topRatedQuerySchema.safeParse({ limit: "0" }).success).toBe(false);
    expect(topRatedQuerySchema.safeParse({ limit: "-3" }).success).toBe(false);
    expect(topRatedQuerySchema.safeParse({ limit: "2.5" }).success).toBe(false);
  });

  test("rejects unknown keys so the list size can't be widened elsewhere", () => {
    expect(
      topRatedQuerySchema.safeParse({ limit: "10", pageSize: "50" }).success,
    ).toBe(false);
  });
});
