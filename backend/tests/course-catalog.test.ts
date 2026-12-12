import { describe, expect, test } from "bun:test";
import {
  courseCatalogFilter,
  courseCatalogSort,
} from "../src/lib/course-query.js";
import {
  courseCatalogQuerySchema,
  type CourseCatalogQuery,
} from "../src/validators/course-list.validator.js";

const defaults: CourseCatalogQuery = {
  level: "all",
  pricing: "all",
  sort: "newest",
  page: 1,
  pageSize: 12,
};

describe("courseCatalogQuerySchema", () => {
  test("defaults to the newest page of every published course", () => {
    expect(courseCatalogQuerySchema.parse({})).toEqual(defaults);
  });

  test("accepts a known category and rejects an unknown one", () => {
    expect(
      courseCatalogQuerySchema.parse({ category: "Web Development" }).category,
    ).toBe("Web Development");
    expect(
      courseCatalogQuerySchema.safeParse({ category: "Astrology" }).success,
    ).toBe(false);
  });

  test("never accepts a status facet", () => {
    expect(
      courseCatalogQuerySchema.safeParse({ status: "draft" }).success,
    ).toBe(false);
  });

  test("caps the page size and rejects fractional pages", () => {
    expect(courseCatalogQuerySchema.parse({ pageSize: "24" }).pageSize).toBe(24);
    expect(courseCatalogQuerySchema.safeParse({ pageSize: "25" }).success).toBe(
      false,
    );
    expect(courseCatalogQuerySchema.safeParse({ page: "1.5" }).success).toBe(
      false,
    );
  });

  test("rejects unknown sort options", () => {
    expect(courseCatalogQuerySchema.safeParse({ sort: "popular" }).success).toBe(
      false,
    );
  });
});

describe("courseCatalogFilter", () => {
  test("always scopes to published courses", () => {
    expect(courseCatalogFilter(defaults)).toEqual({ status: "published" });
  });

  test("applies category, level and price facets", () => {
    const filter = courseCatalogFilter({
      ...defaults,
      category: "Design",
      level: "advanced",
      pricing: "paid",
    });

    expect(filter).toMatchObject({
      status: "published",
      category: "Design",
      level: "advanced",
      pricing: "paid",
    });
  });

  test("treats search input as a literal, not a regex", () => {
    const filter = courseCatalogFilter({ ...defaults, q: "c++ (advanced)" });
    const [title] = filter.$or as unknown as [{ title: RegExp }];

    expect(filter.status).toBe("published");
    expect(title.title.test("C++ (advanced) for all")).toBe(true);
    expect(title.title.test("cxx advanced")).toBe(false);
  });
});

describe("courseCatalogSort", () => {
  test("orders free courses first when sorting by lowest price", () => {
    expect(courseCatalogSort("price-asc")).toEqual({
      priceCents: 1,
      title: 1,
    });
  });

  test("falls back to publish time for the default sort", () => {
    expect(courseCatalogSort("newest")).toEqual({
      reviewedAt: -1,
      updatedAt: -1,
    });
  });

  test("only returns whitelisted fields", () => {
    expect(courseCatalogSort("title")).toEqual({ title: 1 });
  });
});
