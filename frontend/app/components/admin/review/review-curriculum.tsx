import {
  HiOutlineDocumentText,
  HiOutlineVideoCamera,
} from "react-icons/hi";
import type { CourseSection } from "@/lib/api/courses";

/**
 * Read-only curriculum for a staff review: each lesson expands to its written
 * tutorial, with a marker for whether a video is attached.
 */
export function ReviewCurriculum({ sections }: { sections: CourseSection[] }) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/20 sm:p-8">
      <h2 className="text-lg font-bold tracking-tight text-white">Curriculum</h2>
      <p className="mt-1 text-sm text-slate-400">
        Open a lesson to read the material submitted with it.
      </p>

      {sections.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-500">
          This course has no sections yet.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {sections.map((section, sectionIndex) => (
            <article
              key={section.id}
              className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
            >
              <header className="flex items-center gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-bold text-violet-300">
                  {sectionIndex + 1}
                </span>
                <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-white">
                  {section.title || "Untitled section"}
                </h3>
                <span className="shrink-0 text-xs text-slate-500">
                  {section.lessons.length}{" "}
                  {section.lessons.length === 1 ? "lesson" : "lessons"}
                </span>
              </header>

              <ul className="mt-3 space-y-2">
                {section.lessons.map((lesson, lessonIndex) => (
                  <li key={lesson.id}>
                    <details className="group rounded-xl bg-white/[0.03]">
                      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
                        <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                          {sectionIndex + 1}.{lessonIndex + 1}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-slate-200">
                          {lesson.title || "Untitled lesson"}
                        </span>
                        {lesson.isPreview ? (
                          <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                            Free preview
                          </span>
                        ) : null}
                        {lesson.videoPublicId ? (
                          <HiOutlineVideoCamera
                            aria-label="Video attached"
                            className="size-4 shrink-0 text-slate-400"
                          />
                        ) : (
                          <HiOutlineDocumentText
                            aria-label="Written lesson only"
                            className="size-4 shrink-0 text-slate-600"
                          />
                        )}
                        <span
                          aria-hidden
                          className="shrink-0 text-slate-500 transition-transform group-open:rotate-90"
                        >
                          ›
                        </span>
                      </summary>

                      <div className="border-t border-white/5 px-3 py-3">
                        {lesson.summary ? (
                          <p className="text-xs text-slate-400">
                            {lesson.summary}
                          </p>
                        ) : null}
                        {lesson.content ? (
                          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                            {lesson.content}
                          </p>
                        ) : (
                          <p className="mt-2 text-sm text-slate-500">
                            No written material for this lesson.
                          </p>
                        )}
                        <p className="mt-3 text-[11px] font-medium text-slate-500">
                          {lesson.videoPublicId
                            ? "Video attached"
                            : "No video attached"}
                        </p>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
