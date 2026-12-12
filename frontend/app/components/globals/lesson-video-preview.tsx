import { apiErrorMessage } from "@/lib/api/client";
import { useLessonVideoUrl } from "@/lib/hooks/use-lesson-video";
import { cn } from "@/lib/utils";
import { CloudinaryVideoPlayer } from "./cloudinary-video-player";

type LessonVideoPreviewProps = {
  /** Cloudinary id stored on the lesson. */
  publicId: string;
  title?: string;
  className?: string;
};

/**
 * Resolves a signed URL, then hands it to the Cloudinary player. Used by the
 * instructor editor and the admin review workspace; the learner player will
 * reuse it once enrollment checks land.
 */
export function LessonVideoPreview({
  publicId,
  title,
  className,
}: LessonVideoPreviewProps) {
  const video = useLessonVideoUrl(publicId);

  if (video.isPending) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "grid aspect-video place-items-center rounded-xl bg-slate-900 text-sm text-slate-300",
          className,
        )}
      >
        Loading video…
      </div>
    );
  }

  if (video.error) {
    return (
      <div
        role="alert"
        className={cn(
          "grid aspect-video place-items-center gap-3 rounded-xl bg-slate-900 px-6 text-center text-sm text-slate-300",
          className,
        )}
      >
        <p>{apiErrorMessage(video.error, "The video could not be loaded.")}</p>
        <button
          type="button"
          onClick={() => void video.refetch()}
          className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <CloudinaryVideoPlayer
      src={video.data.url}
      cloudName={video.data.cloudName}
      title={title}
      className={className}
    />
  );
}
