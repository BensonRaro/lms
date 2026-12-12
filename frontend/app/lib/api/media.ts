import { api } from "./client";

/** Signed playback details for one lesson video. */
export type LessonVideoSource = {
  /** Signed Cloudinary delivery URL, generated on the server. */
  url: string;
  /** Public cloud name the player needs for analytics and setup. */
  cloudName: string;
};

/** POST /api/media/lesson-video-url — server checks access, returns a signed URL. */
export async function fetchLessonVideoUrl(
  publicId: string,
  signal?: AbortSignal,
) {
  const response = await api.post<{ data: LessonVideoSource }>(
    "/api/media/lesson-video-url",
    { publicId },
    { signal },
  );
  return response.data.data;
}
