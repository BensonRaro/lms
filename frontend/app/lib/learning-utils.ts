import type {
  LearnerCourse,
  LearnerLesson,
  LessonProgress,
} from "./api/learning";

/** A lesson plus its place in the flattened course order. */
export type FlatLesson = {
  lesson: LearnerLesson;
  sectionId: string;
  sectionTitle: string;
  sectionIndex: number;
  index: number;
};

export function flattenLessons(course: LearnerCourse): FlatLesson[] {
  const lessons: FlatLesson[] = [];
  let index = 0;

  course.sections.forEach((section, sectionIndex) => {
    section.lessons.forEach((lesson) => {
      lessons.push({
        lesson,
        sectionId: section.id,
        sectionTitle: section.title,
        sectionIndex,
        index,
      });
      index += 1;
    });
  });

  return lessons;
}

export function findFlatLesson(course: LearnerCourse, lessonId: string | null) {
  if (!lessonId) return null;
  return flattenLessons(course).find((entry) => entry.lesson.id === lessonId) ?? null;
}

/**
 * The lesson the player should open: a valid deep link first, then the saved
 * resume point, then the first unfinished lesson, then anything playable.
 */
export function preferredLessonId(
  course: LearnerCourse,
  requested: string | null,
) {
  const order = flattenLessons(course).filter((entry) => !entry.lesson.locked);
  const requestedEntry = order.find((entry) => entry.lesson.id === requested);

  if (requestedEntry) return requestedEntry.lesson.id;

  const resume = order.find((entry) => entry.lesson.id === course.resumeLessonId);
  if (resume) return resume.lesson.id;

  const next = order.find((entry) => !entry.lesson.completed) ?? order[0];
  return next?.lesson.id ?? null;
}

export function adjacentLessons(course: LearnerCourse, lessonId: string) {
  const order = flattenLessons(course).filter((entry) => !entry.lesson.locked);
  const index = order.findIndex((entry) => entry.lesson.id === lessonId);

  return {
    previous: index > 0 ? order[index - 1] : null,
    next: index >= 0 && index < order.length - 1 ? order[index + 1] : null,
  };
}

/** Merge a heartbeat result into the cached course so every view stays fresh. */
export function applyLessonProgress(
  course: LearnerCourse,
  result: LessonProgress,
): LearnerCourse {
  return {
    ...course,
    progress: result.progress,
    resumeLessonId: course.resumeLessonId,
    sections: course.sections.map((section) => ({
      ...section,
      lessons: section.lessons.map((lesson) =>
        lesson.id === result.lessonId
          ? {
              ...lesson,
              completed: result.completed,
              lastPositionMs: result.lastPositionMs,
              beat: result.beat,
            }
          : lesson,
      ),
    })),
  };
}

/** Human label for the lesson's current state in the curriculum. */
export function lessonStatusLabel(lesson: LearnerLesson) {
  if (lesson.locked) return "Locked";
  if (lesson.completed) return "Completed";
  if (lesson.lastPositionMs > 0) return "In progress";
  return "Not started";
}
