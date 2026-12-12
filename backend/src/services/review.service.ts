import type { Types } from "mongoose";
import { pageWindow } from "../lib/course-query.js";
import type {
  CourseCommentDTO,
  CourseCommentPageDTO,
  CourseReviewsDTO,
  LeanCourseComment,
  LeanCourseRating,
  RatingResultDTO,
  ReviewSummaryDTO,
} from "../lib/review-dto.js";
import { summarizeRatings } from "../lib/review-summary.js";
import type { LeanCourse } from "../lib/course-dto.js";
import { type AppSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { CourseComment } from "../models/course-comment.model.js";
import { CourseRating } from "../models/course-rating.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { findPublishedCourse } from "./learner-course.service.js";
import type {
  CommentInput,
  RatingInput,
  ReviewListQuery,
} from "../validators/review.validator.js";

type CommentRow = {
  _id: Types.ObjectId;
  userId: string;
  body: string;
  authorName: string;
  createdAt: Date;
};

function isDuplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: number }).code === 11000
  );
}

/** Display name captured at post time, capped to the schema limit. */
function displayName(session: AppSession) {
  const name = session.user.name?.trim();
  return (name && name.length > 0 ? name : "Learner").slice(0, 120);
}

function toCommentDTO(row: CommentRow, viewerId?: string): CourseCommentDTO {
  return {
    id: String(row._id),
    body: row.body,
    authorName: row.authorName,
    createdAt: row.createdAt.toISOString(),
    mine: Boolean(viewerId && row.userId === viewerId),
  };
}

async function ratingSummary(courseId: LeanCourse["_id"]): Promise<ReviewSummaryDTO> {
  const buckets = await CourseRating.aggregate<{
    _id: number;
    count: number;
  }>([
    { $match: { courseId } },
    { $group: { _id: "$value", count: { $sum: 1 } } },
  ]);

  return summarizeRatings(
    buckets.map((bucket) => ({ value: bucket._id, count: bucket.count })),
  );
}

/** Writes must be denied unless the caller is actually enrolled. */
async function assertEnrolled(
  session: AppSession,
  course: LeanCourse,
  action: "rate" | "comment",
) {
  const enrolled = await Enrollment.exists({
    userId: session.user.id,
    courseId: course._id,
  });

  if (enrolled) return;

  if (course.pricing === "paid") {
    throw new AppError(
      403,
      "CHECKOUT_REQUIRED",
      "This is a paid course. Checkout is coming soon; preview lessons are free.",
    );
  }

  throw new AppError(
    403,
    "ENROLLMENT_REQUIRED",
    action === "rate"
      ? "Enroll in this course to rate it."
      : "Enroll in this course to join the conversation.",
  );
}

/**
 * Public review section for one published course: aggregate stars, the
 * caller's own rating and a newest-first page of comments.
 */
export async function getCourseReviews(
  session: AppSession | null,
  courseId: string,
  query: ReviewListQuery,
): Promise<CourseReviewsDTO> {
  const course = await findPublishedCourse(courseId);
  const { skip, limit } = pageWindow(query);
  const viewerId = session?.user.id;

  const [summary, comments, total, mine] = await Promise.all([
    ratingSummary(course._id),
    CourseComment.find({ courseId: course._id })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select("userId body authorName createdAt")
      .lean<LeanCourseComment[]>(),
    CourseComment.countDocuments({ courseId: course._id }),
    viewerId
      ? CourseRating.findOne({ userId: viewerId, courseId: course._id })
          .select("value")
          .lean<LeanCourseRating | null>()
      : Promise.resolve(null),
  ]);

  const page: CourseCommentPageDTO = {
    items: comments.map((row) => toCommentDTO(row, viewerId)),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };

  return { summary, myRating: mine?.value ?? null, comments: page };
}

/**
 * Sets the caller's single rating. Repeated calls update the same document;
 * the unique index makes duplicates impossible.
 */
export async function saveCourseRating(
  session: AppSession,
  courseId: string,
  input: RatingInput,
): Promise<RatingResultDTO> {
  const course = await findPublishedCourse(courseId);
  await assertEnrolled(session, course, "rate");

  const filter = { userId: session.user.id, courseId: course._id };
  let value = input.value;

  try {
    const rating = await CourseRating.findOneAndUpdate(
      filter,
      { $set: { value } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean<LeanCourseRating>();
    value = rating?.value ?? value;
  } catch (error) {
    // A concurrent first rating lost the unique-index race; update the winner.
    if (!isDuplicateKey(error)) throw error;
    await CourseRating.updateOne(filter, { $set: { value } });
  }

  return { myRating: value, summary: await ratingSummary(course._id) };
}

/** Appends one comment. Learners may post as many as they like. */
export async function addCourseComment(
  session: AppSession,
  courseId: string,
  input: CommentInput,
): Promise<CourseCommentDTO> {
  const course = await findPublishedCourse(courseId);
  await assertEnrolled(session, course, "comment");

  const created = await CourseComment.create({
    userId: session.user.id,
    courseId: course._id,
    body: input.body,
    authorName: displayName(session),
  });

  // `toObject()` drops the Mongoose wrapper; the mapper only reads public
  // fields, so no internals leave the API.
  return toCommentDTO(created.toObject() as LeanCourseComment, session.user.id);
}
