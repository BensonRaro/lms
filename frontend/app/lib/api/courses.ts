import { api } from "./client";
import { EXPERTISE_TOPICS, type ExpertiseTopic } from "./instructors";

export const COURSE_LEVELS = [
  "beginner",
  "intermediate",
  "advanced",
] as const;

export type CourseLevel = (typeof COURSE_LEVELS)[number];
export type CourseStatus = "draft" | "in_review" | "published" | "rejected";
export type CoursePricing = "free" | "paid";

/** Prices are USD cents; mirrors the backend validator. */
export const MIN_COURSE_PRICE_CENTS = 100;
export const MAX_COURSE_PRICE_CENTS = 1_000_000;

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** "$12.00" — all course prices are stored in USD cents. */
export function formatUsd(cents: number) {
  return USD.format(cents / 100);
}

/** "Free" or the formatted price, for list rows and summaries. */
export function coursePriceLabel(
  pricing: CoursePricing,
  priceCents: number | null,
) {
  return pricing === "paid" && priceCents !== null
    ? formatUsd(priceCents)
    : "Free";
}

export type CourseLesson = {
  id: string;
  title: string;
  summary: string;
  content: string;
  /** Cloudinary id of the lesson video, or null for a written-only lesson. */
  videoPublicId: string | null;
  /** The first lesson of the first section is always the free preview. */
  isPreview: boolean;
};

export type CourseSection = {
  id: string;
  title: string;
  lessons: CourseLesson[];
};

/** Mirrors `CourseDTO` on the backend. */
export type Course = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: ExpertiseTopic;
  level: CourseLevel;
  thumbnailUrl: string | null;
  thumbnailPublicId: string | null;
  pricing: CoursePricing;
  priceCents: number | null;
  status: CourseStatus;
  submittedAt: string | null;
  /** Why an admin sent the last submission back; null unless rejected. */
  rejectionReason: string | null;
  reviewedAt: string | null;
  sections: CourseSection[];
  lessonCount: number;
  updatedAt: string;
};

export type CourseSummary = {
  id: string;
  title: string;
  status: CourseStatus;
  category: ExpertiseTopic;
  level: CourseLevel;
  thumbnailUrl: string | null;
  lessonCount: number;
  pricing: CoursePricing;
  priceCents: number | null;
  updatedAt: string;
};

/** Filters shared by the instructor course list and the admin catalog. */
export const COURSE_STATUS_FILTERS = [
  "all",
  "draft",
  "in_review",
  "published",
  "rejected",
] as const;

export type CourseStatusFilter = (typeof COURSE_STATUS_FILTERS)[number];

export const COURSE_PRICING_FILTERS = ["all", "free", "paid"] as const;

export type CoursePricingFilter = (typeof COURSE_PRICING_FILTERS)[number];

/** Same price options on both course lists, so labels can't drift. */
export const COURSE_PRICING_OPTIONS: {
  value: CoursePricingFilter;
  label: string;
}[] = [
  { value: "all", label: "Any price" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
];

/** Query accepted by both course list endpoints. */
export type CourseListQuery = {
  q?: string;
  status: CourseStatusFilter;
  pricing: CoursePricingFilter;
  page: number;
  pageSize: number;
};

export type CourseStatusCounts = Record<CourseStatus, number>;

/** One page of courses plus what the pager and checklist need. */
export type CoursePage = {
  items: CourseSummary[];
  total: number;
  page: number;
  pageSize: number;
  counts: CourseStatusCounts;
};

export const COURSE_CATEGORY_FILTERS = ["all", ...EXPERTISE_TOPICS] as const;

export type CourseCategoryFilter = (typeof COURSE_CATEGORY_FILTERS)[number];

export const COURSE_LEVEL_FILTERS = ["all", ...COURSE_LEVELS] as const;

export type CourseLevelFilter = (typeof COURSE_LEVEL_FILTERS)[number];

export const COURSE_LEVEL_OPTIONS: {
  value: CourseLevelFilter;
  label: string;
}[] = [
  { value: "all", label: "All levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const COURSE_CATALOG_SORTS = [
  "newest",
  "price-asc",
  "price-desc",
  "title",
] as const;

export type CourseCatalogSort = (typeof COURSE_CATALOG_SORTS)[number];

export const COURSE_CATALOG_SORT_OPTIONS: {
  value: CourseCatalogSort;
  label: string;
}[] = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title", label: "Title A–Z" },
];

/** Aggregated stars for a course. Only lists that aggregate them set this. */
export type CourseRatingSummary = {
  /** Mean star value, rounded to one decimal. */
  average: number;
  count: number;
};

/** A published course as shown on the public catalog cards. */
export type CatalogCourse = {
  id: string;
  title: string;
  subtitle: string;
  category: ExpertiseTopic;
  level: CourseLevel;
  thumbnailUrl: string | null;
  lessonCount: number;
  pricing: CoursePricing;
  priceCents: number | null;
  /** Null on the plain catalog, where stars are not aggregated. */
  rating: CourseRatingSummary | null;
  updatedAt: string;
};

/** Query accepted by the public catalog endpoint. */
export type CourseCatalogQuery = {
  q?: string;
  category?: ExpertiseTopic;
  level: CourseLevelFilter;
  pricing: CoursePricingFilter;
  sort: CourseCatalogSort;
  page: number;
  pageSize: number;
};

export type CourseCatalogPage = {
  items: CatalogCourse[];
  total: number;
  page: number;
  pageSize: number;
};

/** Body accepted by the draft save and submit endpoints. */
export type CourseDraftPayload = {
  title: string;
  subtitle: string;
  description: string;
  category: ExpertiseTopic;
  level: CourseLevel;
  thumbnailPublicId: string | null;
  pricing: CoursePricing;
  priceCents: number | null;
  sections: {
    id?: string;
    title: string;
    lessons: {
      id?: string;
      title: string;
      summary: string;
      content: string;
      videoPublicId: string | null;
    }[];
  }[];
};

/** GET /api/courses/mine — filtered, paged list of the caller's courses. */
export async function fetchMyCourses(query: CourseListQuery) {
  const response = await api.get<{ data: CoursePage }>("/api/courses/mine", {
    params: {
      status: query.status,
      pricing: query.pricing,
      page: query.page,
      pageSize: query.pageSize,
      ...(query.q ? { q: query.q } : {}),
    },
  });
  return response.data.data;
}

/** GET /api/courses — public catalog of published courses. */
export async function fetchCourseCatalog(query: CourseCatalogQuery) {
  const response = await api.get<{ data: CourseCatalogPage }>("/api/courses", {
    params: {
      level: query.level,
      pricing: query.pricing,
      sort: query.sort,
      page: query.page,
      pageSize: query.pageSize,
      ...(query.q ? { q: query.q } : {}),
      ...(query.category ? { category: query.category } : {}),
    },
  });
  return response.data.data;
}

/** GET /api/courses/top-rated — the home page's best-rated shelf. */
export async function fetchTopRatedCourses(limit: number) {
  const response = await api.get<{ data: { items: CatalogCourse[] } }>(
    "/api/courses/top-rated",
    { params: { limit } },
  );
  return response.data.data.items;
}

/** GET /api/courses/:courseId */
export async function fetchCourse(courseId: string, signal?: AbortSignal) {
  const response = await api.get<{ data: Course }>(
    `/api/courses/${courseId}`,
    { signal },
  );
  return response.data.data;
}

/** POST /api/courses */
export async function createCourseDraft(payload: CourseDraftPayload) {
  const response = await api.post<{ data: Course }>("/api/courses", payload);
  return response.data.data;
}

/** PUT /api/courses/:courseId */
export async function updateCourseDraft(
  courseId: string,
  payload: CourseDraftPayload,
) {
  const response = await api.put<{ data: Course }>(
    `/api/courses/${courseId}`,
    payload,
  );
  return response.data.data;
}

/** POST /api/courses/:courseId/submit */
export async function submitCourseForReview(
  courseId: string,
  payload: CourseDraftPayload,
) {
  const response = await api.post<{ data: Course }>(
    `/api/courses/${courseId}/submit`,
    payload,
  );
  return response.data.data;
}

/** DELETE /api/courses/:courseId — drafts and rejected courses only. */
export async function deleteCourse(courseId: string) {
  await api.delete(`/api/courses/${courseId}`);
}
