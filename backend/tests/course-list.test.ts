import { describe, expect, test } from "bun:test";
import { courseListFilter } from "../src/lib/course-query.js";
import { courseListQuerySchema } from "../src/validators/course-list.validator.js";

const defaults = { status: "all", pricing: "all", page: 1, pageSize: 10 } as const;

describe("courseListQuerySchema", () => {
  test("defaults to every course on the first page", () => {
    expect(courseListQuerySchema.parse({})).toEqual(defaults);
  });

  test("coerces paging and caps the page size", () => {
    const parsed = courseListQuerySchema.parse({ page: "3", pageSize: "50" });
    expect(parsed.page).toBe(3);
    expect(parsed.pageSize).toBe(50);

    expect(courseListQuerySchema.safeParse({ page: "0" }).success).toBe(false);
    expect(courseListQuerySchema.safeParse({ pageSize: "51" }).success).toBe(
      false,
    );
    expect(courseListQuerySchema.safeParse({ page: "2.5" }).success).toBe(false);
  });

  test("rejects unknown filters, statuses and overlong searches", () => {
    expect(
      courseListQuerySchema.safeParse({ status: "archived" }).success,
    ).toBe(false);
    expect(courseListQuerySchema.safeParse({ sort: "title" }).success).toBe(
      false,
    );
    expect(
      courseListQuerySchema.safeParse({ q: "x".repeat(101) }).success,
    ).toBe(false);
  });

  test("trims the search term", () => {
    expect(courseListQuerySchema.parse({ q: "  algebra  " }).q).toBe("algebra");
  });
});

describe("courseListFilter", () => {
  test("scopes to the owner and applies enum filters", () => {
    const filter = courseListFilter(
      { ...defaults, status: "in_review", pricing: "paid" },
      { instructorId: "user-1" },
    );

    expect(filter).toMatchObject({
      instructorId: "user-1",
      status: "in_review",
      pricing: "paid",
    });
  });

  test("omits filters set to all", () => {
    expect(courseListFilter({ ...defaults })).toEqual({});
  });

  test("treats the search term as a literal, not a regex", () => {
    const filter = courseListFilter({
      ...defaults,
      q: "c++ (advanced)",
    });
    const [title, subtitle] = filter.$or as unknown as [
      { title: RegExp },
      { subtitle: RegExp },
    ];

    expect(title.title.test("C++ (advanced) for all")).toBe(true);
    expect(title.title.test("cxx advanced")).toBe(false);
    expect(title.title.source).toContain("\\+\\+");
    expect(subtitle.subtitle.source).toBe(title.title.source);
  });

  test("does not let a wildcard in the term match everything", () => {
    const filter = courseListFilter({ ...defaults, q: "a.*" });
    const [title] = filter.$or as unknown as [{ title: RegExp }];

    expect(title.title.test("a.* literal")).toBe(true);
    expect(title.title.test("abc")).toBe(false);
  });
});
