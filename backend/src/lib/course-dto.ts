import type { Types } from "mongoose";
import type { ReviewSummaryDTO } from "./review-dto.js";
import { cloudinaryThumbnailUrl } from "./cloudinary/index.js";

export type CourseStatus = "draft" | "in_review" | "published" | "rejected";
export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type CoursePricing = "free" | "paid";

/** Stored Cloudinary reference; the delivery URL is built from it. */
export type MediaAsset = { publicId: string; version: number };

/** Plain shapes returned by `.lean()`, used for DTO mapping only. */
export type LeanLesson = {
  _id: Types.ObjectId;
  title: string;
  summary: string;
  content: string;
  video: MediaAsset | null;
  isPreview: boolean;
};

export type LeanSection = {
  _id: Types.ObjectId;
  title: string;
  lessons: LeanLesson[];
};

export type LeanCourse = {
  _id: Types.ObjectId;
  instructorId: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: CourseLevel;
  thumbnail: MediaAsset | null;
  pricing: CoursePricing;
  priceCents: number | null;
  status: CourseStatus;
  submittedAt: Date | null;
  rejectionReason: string | null;
  reviewedAt: Date | null;
  sections: LeanSection[];
  createdAt: Date;
  updatedAt: Date;
};

export type LessonDTO = {
  id: string;
  title: string;
  summary: string;
  content: string;
  videoPublicId: string | null;
  isPreview: boolean;
};

export type SectionDTO = {
  id: string;
  title: string;
  lessons: LessonDTO[];
};

export type CourseDTO = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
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
  sections: SectionDTO[];
  lessonCount: number;
  updatedAt: string;
};

/** Row shape for the instructor's course list. */
export type CourseSummaryDTO = {
  id: string;
  title: string;
  status: CourseStatus;
  category: string;
  level: CourseLevel;
  thumbnailUrl: string | null;
  lessonCount: number;
  pricing: CoursePricing;
  priceCents: number | null;
  updatedAt: string;
};

/** Row shape for the admin course lists: enough to triage and browse. */
export type AdminCourseSummaryDTO = {
  id: string;
  title: string;
  status: CourseStatus;
  category: string;
  level: CourseLevel;
  thumbnailUrl: string | null;
  lessonCount: number;
  pricing: CoursePricing;
  priceCents: number | null;
  submittedAt: string | null;
  updatedAt: string;
};

/** Card shape for the public catalog; nothing private or draft-only. */
export type CatalogCourseDTO = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  level: CourseLevel;
  thumbnailUrl: string | null;
  lessonCount: number;
  pricing: CoursePricing;
  priceCents: number | null;
  /** Populated only by the top-rated list; null on plain catalog cards. */
  rating: ReviewSummaryDTO | null;
  updatedAt: string;
};

/**
 * Lean catalog read: only the fields a card needs. Lesson bodies are not
 * projected, only the section lesson arrays used for the lesson count.
 */
export type LeanCatalogCourse = Pick<
  LeanCourse,
  | "_id"
  | "title"
  | "subtitle"
  | "category"
  | "level"
  | "thumbnail"
  | "pricing"
  | "priceCents"
  | "updatedAt"
> & {
  sections: { lessons: unknown[] }[];
};

export function countLessons(sections: { lessons: unknown[] }[]) {
  return sections.reduce((total, section) => total + section.lessons.length, 0);
}

function thumbnailUrl(media: MediaAsset | null) {
  return media ? cloudinaryThumbnailUrl(media.publicId, media.version) : null;
}

/** Strips Mongo internals so no raw document ever leaves the API. */
export function toCourseDTO(doc: LeanCourse): CourseDTO {
  return {
    id: String(doc._id),
    title: doc.title,
    subtitle: doc.subtitle,
    description: doc.description,
    category: doc.category,
    level: doc.level,
    thumbnailUrl: thumbnailUrl(doc.thumbnail),
    thumbnailPublicId: doc.thumbnail?.publicId ?? null,
    pricing: doc.pricing ?? "free",
    priceCents: doc.priceCents ?? null,
    status: doc.status,
    submittedAt: doc.submittedAt ? doc.submittedAt.toISOString() : null,
    rejectionReason: doc.rejectionReason ?? null,
    reviewedAt: doc.reviewedAt ? doc.reviewedAt.toISOString() : null,
    sections: doc.sections.map((section) => ({
      id: String(section._id),
      title: section.title,
      lessons: section.lessons.map((lesson) => ({
        id: String(lesson._id),
        title: lesson.title,
        summary: lesson.summary,
        content: lesson.content,
        videoPublicId: lesson.video?.publicId ?? null,
        isPreview: lesson.isPreview ?? false,
      })),
    })),
    lessonCount: countLessons(doc.sections),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toCourseSummaryDTO(doc: LeanCourse): CourseSummaryDTO {
  return {
    id: String(doc._id),
    title: doc.title,
    status: doc.status,
    category: doc.category,
    level: doc.level,
    thumbnailUrl: thumbnailUrl(doc.thumbnail),
    lessonCount: countLessons(doc.sections),
    pricing: doc.pricing ?? "free",
    priceCents: doc.priceCents ?? null,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toAdminCourseSummaryDTO(
  doc: LeanCourse,
): AdminCourseSummaryDTO {
  return {
    id: String(doc._id),
    title: doc.title,
    status: doc.status,
    category: doc.category,
    level: doc.level,
    thumbnailUrl: thumbnailUrl(doc.thumbnail),
    lessonCount: countLessons(doc.sections),
    pricing: doc.pricing ?? "free",
    priceCents: doc.priceCents ?? null,
    submittedAt: doc.submittedAt ? doc.submittedAt.toISOString() : null,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

/**
 * Public catalog card; the mapper strips every internal field. `rating` stays
 * null unless the caller already aggregated it (see the top-rated service).
 */
export function toCatalogCourseDTO(
  doc: LeanCatalogCourse,
  rating: ReviewSummaryDTO | null = null,
): CatalogCourseDTO {
  return {
    id: String(doc._id),
    title: doc.title,
    subtitle: doc.subtitle,
    category: doc.category,
    level: doc.level,
    thumbnailUrl: thumbnailUrl(doc.thumbnail),
    lessonCount: countLessons(doc.sections),
    pricing: doc.pricing ?? "free",
    priceCents: doc.priceCents ?? null,
    rating,
    updatedAt: doc.updatedAt.toISOString(),
  };
}
