import { HiOutlineBookOpen } from "react-icons/hi";
import type { LearnerLesson } from "@/lib/api/learning";

/** Splits markdown-ish tutorial text into paragraphs without a renderer. */
function paragraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/**
 * Lesson overview tab: the written tutorial beneath the video. Content is
 * rendered as plain text (whitespace preserved) so instructor markdown can
 * never inject HTML.
 */
export function LessonContent({ lesson }: { lesson: LearnerLesson }) {
  return (
    <article className="max-w-[70ch]">
      <h2 className="text-xl font-extrabold tracking-tight text-foreground">
        {lesson.title}
      </h2>
      {lesson.summary ? (
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {lesson.summary}
        </p>
      ) : null}

      {lesson.content ? (
        <div className="mt-5 space-y-4 text-[15px] leading-7 text-slate-700">
          {paragraphs(lesson.content).map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-8 text-center">
          <HiOutlineBookOpen
            aria-hidden
            className="mx-auto size-6 text-slate-400"
          />
          <p className="mt-2 text-sm font-semibold text-foreground">
            No written notes for this lesson
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Watch the video above, then use the curriculum to keep going.
          </p>
        </div>
      )}
    </article>
  );
}
