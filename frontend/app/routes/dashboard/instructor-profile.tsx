import type { Route } from "./+types/instructor-profile";
import {
  DashboardErrorState,
  DashboardSkeleton,
} from "@/components/instructor/dashboard-states";
import { ProfileEditor } from "@/components/instructor/profile-editor";
import { apiErrorMessage } from "@/lib/api/client";
import { useInstructorProfile } from "@/lib/hooks/use-instructor";
import { useSessionUser } from "@/lib/session";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Instructor profile · Lumina" },
    {
      name: "description",
      content:
        "Edit the profile learners see alongside your courses: headline, bio, topics and experience.",
    },
  ];
}

/**
 * Instructor profile settings: loads the signed-in instructor's own profile,
 * then lets them edit it with a live preview. The dashboard layout already
 * gated the instructor role.
 */
export default function InstructorProfilePage() {
  const { user } = useSessionUser();
  const profileQuery = useInstructorProfile({
    userId: user?.id,
    enabled: Boolean(user?.id),
  });

  if (!user || profileQuery.isPending) {
    return <DashboardSkeleton />;
  }

  if (profileQuery.error) {
    return (
      <DashboardErrorState
        title="We couldn't load your profile"
        message={apiErrorMessage(profileQuery.error, "Please try again.")}
        onRetry={() => void profileQuery.refetch()}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Account
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
          Instructor profile
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
          This is what learners see alongside your courses. Edit your headline,
          topics and bio anytime.
        </p>
      </header>

      <ProfileEditor
        profile={profileQuery.data ?? null}
        userName={user.name || "Instructor"}
      />
    </div>
  );
}
