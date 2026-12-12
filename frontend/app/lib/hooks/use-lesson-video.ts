import { useQuery } from "@tanstack/react-query";
import { fetchLessonVideoUrl } from "@/lib/api/media";
import { mediaKeys } from "@/lib/query/keys";

/** Resolves a signed playback URL for a lesson video the user may preview. */
export function useLessonVideoUrl(publicId: string) {
  return useQuery({
    queryKey: mediaKeys.lessonVideo(publicId),
    queryFn: ({ signal }) => fetchLessonVideoUrl(publicId, signal),
    enabled: publicId.length > 0,
    // A signed URL keeps working for the whole editing session; avoid
    // re-signing every time the preview is reopened.
    staleTime: 10 * 60 * 1000,
  });
}
