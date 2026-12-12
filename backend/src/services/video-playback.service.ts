import {
  cloudinaryPublicConfig,
  cloudinarySignedVideoUrl,
  getCloudinaryAsset,
} from "../lib/cloudinary/index.js";
import { parseMediaPublicId } from "../lib/cloudinary/media-path.js";
import { roleOf, type AppSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { Course } from "../models/course.model.js";
import {
  assertLessonPlayable,
  loadLessonContext,
} from "./lesson-access.service.js";

export type LessonVideoUrlDTO = {
  /** Signed delivery URL, generated per request and never stored. */
  url: string;
  /** Public cloud name the player needs to initialize. */
  cloudName: string;
};

/**
 * Confirms an editor preview is allowed: instructors only reach uploads under
 * their own folder; staff may preview any video a course references.
 */
async function assertCanPreviewUpload(session: AppSession, publicId: string) {
  const media = parseMediaPublicId(publicId);

  if (!media || media.kind !== "video") {
    throw new AppError(400, "INVALID_MEDIA", "That is not a lesson video.");
  }

  const role = roleOf(session);

  if (role === "instructor") {
    if (media.userId !== session.user.id) {
      throw new AppError(404, "MEDIA_NOT_FOUND", "This video could not be found.");
    }
    return;
  }

  if (role === "admin" || role === "superadmin") {
    // Staff may only preview media a course actually references, never any
    // random id they happen to know.
    const referenced = await Course.exists({
      "sections.lessons.video.publicId": publicId,
    });

    if (!referenced) {
      throw new AppError(404, "MEDIA_NOT_FOUND", "This video could not be found.");
    }
    return;
  }

  throw new AppError(403, "FORBIDDEN", "You do not have access to this video.");
}

/** Looks the asset up so the signature covers its current version/format. */
async function signedVideo(publicId: string): Promise<LessonVideoUrlDTO> {
  const lookup = await getCloudinaryAsset({
    resourceType: "video",
    deliveryType: "authenticated",
    publicId,
  });

  if (lookup.status === "missing") {
    throw new AppError(404, "MEDIA_NOT_FOUND", "This video could not be found.");
  }

  if (lookup.status === "unavailable") {
    throw new AppError(
      503,
      "MEDIA_UNAVAILABLE",
      "The video is unavailable right now. Please try again in a moment.",
    );
  }

  return {
    url: cloudinarySignedVideoUrl({
      publicId: lookup.asset.publicId,
      version: lookup.asset.version,
      format: lookup.asset.format,
    }),
    cloudName: cloudinaryPublicConfig().cloudName,
  };
}

/** POST /api/media/lesson-video-url — signed URL for an in-editor preview. */
export async function getLessonVideoUrl(
  session: AppSession,
  publicId: string,
): Promise<LessonVideoUrlDTO> {
  await assertCanPreviewUpload(session, publicId);
  return signedVideo(publicId);
}

/**
 * POST /api/media/learn/lesson-video-url — learner playback. The lesson is
 * looked up inside a published course first, so enrollment or the free-preview
 * flag decides access before any Cloudinary call is made.
 */
export async function getLearnerLessonVideoUrl(
  session: AppSession | null,
  courseId: string,
  lessonId: string,
): Promise<LessonVideoUrlDTO> {
  const context = await loadLessonContext(session, courseId, lessonId);
  assertLessonPlayable(context);

  if (!context.lesson.video) {
    throw new AppError(404, "VIDEO_NOT_FOUND", "This lesson has no video.");
  }

  return signedVideo(context.lesson.video.publicId);
}
