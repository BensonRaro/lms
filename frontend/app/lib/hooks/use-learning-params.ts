import { useCallback } from "react";
import { useSearchParams } from "react-router";

export type LearningTab = "overview" | "reviews";

/**
 * The selected lesson and active tab live in the URL so a deep link reopens
 * the same moment (`?lesson=…&tab=reviews`) and refresh keeps your place.
 */
export function useLearningParams() {
  const [params, setParams] = useSearchParams();
  const lessonId = params.get("lesson");
  const tab: LearningTab = params.get("tab") === "reviews" ? "reviews" : "overview";

  const setLessonId = useCallback(
    (nextLessonId: string) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set("lesson", nextLessonId);
          next.delete("tab");
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const setTab = useCallback(
    (nextTab: LearningTab) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (nextTab === "overview") next.delete("tab");
          else next.set("tab", nextTab);
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  return { lessonId, tab, setLessonId, setTab };
}
