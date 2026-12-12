import type { Route } from "./+types/detail";
import { Link, useParams } from "react-router";
import { HiOutlineArrowLeft, HiOutlineRefresh } from "react-icons/hi";
import { SiteHeader } from "@/components/globals/site-header";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { useCheckoutReturn } from "@/lib/hooks/use-checkout-return";
import {
  useEnrollInCourse,
  useLearnerCourse,
  useStartCheckout,
} from "@/lib/hooks/use-learning";
import { useLearningParams } from "@/lib/hooks/use-learning-params";
import { useSessionUser } from "@/lib/session";
import { CheckoutReturnNotice } from "./components/checkout-return-notice";
import { CourseLanding } from "./components/course-landing";
import { LearnWorkspace } from "./components/learn-workspace";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Course · Lumina" },
    {
      name: "description",
      content:
        "Watch lesson videos, read the written tutorials and keep your progress across devices on Lumina.",
    },
  ];
}

export default function CourseDetailPage() {
  const { courseId = "" } = useParams();
  const course = useLearnerCourse(courseId);
  const enroll = useEnrollInCourse(courseId);
  const checkout = useStartCheckout(courseId);
  const { lessonId, tab, setLessonId, setTab } = useLearningParams();
  const { user, isPending: sessionPending } = useSessionUser();
  const checkoutReturn = useCheckoutReturn(
    course.data?.access,
    course.refetch,
  );

  if (course.isPending) {
    return <CourseSkeleton />;
  }

  if (course.error) {
    const notFound =
      course.error instanceof ApiError && course.error.status === 404;

    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto grid min-h-[60vh] w-full max-w-[90rem] place-items-center px-4 py-16">
          <div className="w-full max-w-lg rounded-[32px] border border-white bg-white/90 p-8 text-center shadow-soft-3d">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              {notFound ? "Course not found" : "We couldn't open this course"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {apiErrorMessage(
                course.error,
                "The course may have been unpublished or the link is no longer valid.",
              )}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600"
              >
                <HiOutlineArrowLeft className="size-4" />
                Browse courses
              </Link>
              {!notFound ? (
                <button
                  type="button"
                  onClick={() => void course.refetch()}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-foreground"
                >
                  <HiOutlineRefresh className="size-4" />
                  Try again
                </button>
              ) : null}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const data = course.data;
  const notice =
    checkoutReturn.state &&
    (checkoutReturn.state === "cancelled" || data.access !== "full") ? (
      <CheckoutReturnNotice
        state={checkoutReturn.state}
        waiting={checkoutReturn.waiting}
        onRefresh={checkoutReturn.retry}
        onDismiss={checkoutReturn.dismiss}
      />
    ) : null;

  if (data.access === "full") {
    return (
      <>
        {notice}
        <LearnWorkspace
          course={data}
          requestedLessonId={lessonId}
          tab={tab}
          onSelectLesson={setLessonId}
          onSelectTab={setTab}
        />
      </>
    );
  }

  return (
    <>
      {notice}
      <CourseLanding
        course={data}
        requestedLessonId={lessonId}
        onSelectLesson={setLessonId}
        onEnroll={() => enroll.mutate()}
        enrollPending={enroll.isPending}
        enrollError={
          enroll.error
            ? apiErrorMessage(enroll.error, "We couldn't enroll you right now.")
            : null
        }
        onCheckout={() => checkout.mutate()}
        checkoutPending={checkout.isPending}
        checkoutError={
          checkout.error
            ? apiErrorMessage(
                checkout.error,
                "We couldn't open checkout right now.",
              )
            : null
        }
        signedIn={Boolean(user)}
        sessionPending={sessionPending}
      />
    </>
  );
}

function CourseSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main
        aria-busy="true"
        className="mx-auto grid w-full max-w-[90rem] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8"
      >
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-slate-200/70" />
          <div className="aspect-video animate-pulse rounded-[26px] bg-slate-200/70" />
          <div className="h-40 animate-pulse rounded-[26px] bg-slate-200/50" />
        </div>
        <div className="h-[420px] animate-pulse rounded-[26px] bg-slate-200/50" />
      </main>
    </div>
  );
}
