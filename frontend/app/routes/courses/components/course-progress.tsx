import type { LearnerProgress } from "@/lib/api/learning";

/**
 * Compact course progress: a labelled bar with accessible values. Shared by
 * the player header and the course landing page.
 */
export function CourseProgress({
  progress,
  className,
}: {
  progress: LearnerProgress;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-3 text-xs font-medium text-slate-500">
        <span>
          {progress.completedLessons} of {progress.totalLessons} lessons
        </span>
        <span className="font-semibold text-foreground">{progress.percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Course progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${progress.percent}%` }}
        />
      </div>
    </div>
  );
}
