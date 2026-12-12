import { HiOutlineBookOpen, HiOutlineRefresh } from "react-icons/hi";
import { apiErrorMessage } from "@/lib/api/client";
import type { LearnerLesson } from "@/lib/api/learning";
import { useLearnerLessonVideo } from "@/lib/hooks/use-learning";
import { cn } from "@/lib/utils";
import { CloudinaryVideoPlayer } from "@/components/globals/cloudinary-video-player";

type LessonVideoProps = {
  courseId: string;
  lesson: LearnerLesson;
  initialTimeMs?: number;
  onProgress?: (snapshot: { positionMs: number; durationMs: number }) => void;
  onPlayingChange?: (playing: boolean) => void;
  onEnded?: () => void;
  className?: string;
};

/**
 * Resolves the signed playback URL for one lesson and mounts the Cloudinary
 * player. Used by the enrolled player and the free-preview landing page.
 */
export function LessonVideo({
  courseId,
  lesson,
  initialTimeMs = 0,
  onProgress,
  onPlayingChange,
  onEnded,
  className,
}: LessonVideoProps) {
  const video = useLearnerLessonVideo(
    courseId,
    lesson.hasVideo ? lesson.id : "",
  );

  if (!lesson.hasVideo) {
    return (
      <div
        className={cn(
          "grid aspect-video place-items-center rounded-2xl border border-white bg-slate-900 px-6 text-center",
          className,
        )}
      >
        <div>
          <HiOutlineBookOpen className="mx-auto size-8 text-slate-500" />
          <p className="mt-2 text-sm text-slate-300">
            This lesson is a written tutorial. Read it below.
          </p>
        </div>
      </div>
    );
  }

  if (video.isPending) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "grid aspect-video place-items-center rounded-2xl bg-slate-900 text-sm text-slate-300",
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
          "grid aspect-video place-items-center gap-3 rounded-2xl bg-slate-900 px-6 text-center text-sm text-slate-300",
          className,
        )}
      >
        <p>{apiErrorMessage(video.error, "The video could not be loaded.")}</p>
        <button
          type="button"
          onClick={() => void video.refetch()}
          className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          <HiOutlineRefresh className="size-4" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <CloudinaryVideoPlayer
      key={lesson.id}
      src={video.data.url}
      cloudName={video.data.cloudName}
      title={lesson.title}
      initialTimeMs={initialTimeMs}
      onProgress={onProgress}
      onPlayingChange={onPlayingChange}
      onEnded={onEnded}
      className={cn("aspect-video w-full", className)}
    />
  );
}
