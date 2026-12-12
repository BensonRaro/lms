import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createCourseDraft,
  deleteCourse,
  fetchCourse,
  fetchCourseCatalog,
  fetchMyCourses,
  fetchTopRatedCourses,
  submitCourseForReview,
  updateCourseDraft,
  type CourseCatalogQuery,
  type CourseDraftPayload,
  type CourseListQuery,
} from "@/lib/api/courses";
import { courseKeys } from "@/lib/query/keys";

/**
 * A filtered page of the public catalog. Placeholder data keeps the previous
 * cards visible while a new page or filter loads.
 */
export function useCourseCatalog(query: CourseCatalogQuery) {
  return useQuery({
    queryKey: courseKeys.catalog(query),
    queryFn: () => fetchCourseCatalog(query),
    placeholderData: keepPreviousData,
  });
}

/** The home page's best-rated published courses; read-only and public. */
export function useTopRatedCourses(limit: number) {
  return useQuery({
    queryKey: courseKeys.topRated(limit),
    queryFn: () => fetchTopRatedCourses(limit),
  });
}

/**
 * A filtered page of the signed-in instructor's courses. The filters are part
 * of the cache key, so switching tabs never shows another query's rows.
 */
export function useMyCourses({
  userId,
  enabled,
  query,
}: {
  userId: string | undefined;
  enabled: boolean;
  query: CourseListQuery;
}) {
  return useQuery({
    queryKey: courseKeys.mine(userId ?? "anonymous", query),
    queryFn: () => fetchMyCourses(query),
    enabled,
    // Keep the current page visible while the next one loads.
    placeholderData: keepPreviousData,
  });
}

/** One course for the editor. `courseId` is ignored while `enabled` is false. */
export function useCourse({
  userId,
  courseId,
  enabled,
}: {
  userId: string | undefined;
  courseId: string;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: courseKeys.detail(userId ?? "anonymous", courseId),
    queryFn: ({ signal }) => fetchCourse(courseId, signal),
    enabled,
  });
}

/** Creates the course when `courseId` is absent, otherwise updates it. */
export function useSaveCourseDraft() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      courseId,
      payload,
    }: {
      courseId?: string;
      payload: CourseDraftPayload;
    }) =>
      courseId
        ? updateCourseDraft(courseId, payload)
        : createCourseDraft(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}

/**
 * Saves the latest edits and sends the course to admin review. A course that
 * has never been saved is created first so submitting from a new editor works.
 */
export function useSubmitCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      payload,
    }: {
      courseId?: string;
      payload: CourseDraftPayload;
    }) => {
      const id = courseId ?? (await createCourseDraft(payload)).id;
      return submitCourseForReview(id, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}

/** Deletes a draft or rejected course and refreshes lists and cached details. */
export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: string) => deleteCourse(courseId),
    onSuccess: () => {
      // Drop cached course details so a return visit can't show a deleted course.
      queryClient.removeQueries({ queryKey: [...courseKeys.all, "detail"] });
      void queryClient.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}
