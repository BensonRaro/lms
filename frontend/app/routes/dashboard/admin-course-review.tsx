import { useParams } from "react-router";
import type { Route } from "./+types/admin-course-review";
import {
  AdminErrorState,
  AdminSkeleton,
} from "@/components/admin/admin-states";
import { CourseReview } from "@/components/admin/review/course-review";
import { apiErrorMessage } from "@/lib/api/client";
import { useReviewCourse } from "@/lib/hooks/use-admin";
import { useSessionUser } from "@/lib/session";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Course review · Lumina" },
    {
      name: "description",
      content: "Read a submitted course and decide whether it goes live.",
    },
  ];
}

export default function AdminCourseReviewPage() {
  const { courseId } = useParams();
  const { user } = useSessionUser();
  const courseQuery = useReviewCourse({
    courseId: courseId ?? "",
    enabled: Boolean(user?.id),
  });

  if (!user || courseQuery.isPending) {
    return <AdminSkeleton />;
  }

  if (courseQuery.error) {
    return (
      <AdminErrorState
        title="We couldn't load this course"
        message={apiErrorMessage(
          courseQuery.error,
          "Please try again in a moment.",
        )}
        onRetry={() => void courseQuery.refetch()}
      />
    );
  }

  return <CourseReview course={courseQuery.data} />;
}
