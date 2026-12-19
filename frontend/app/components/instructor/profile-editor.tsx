import { useState, type FormEvent } from "react";
import { HiOutlineCheck, HiOutlineInformationCircle } from "react-icons/hi";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api/client";
import type { InstructorProfile } from "@/lib/api/instructors";
import { useUpdateInstructorProfile } from "@/lib/hooks/use-instructor";
import { MAX_EXPERTISE_TOPICS } from "./expertise-picker";
import { InstructorProfileCard } from "./profile-card";
import { ProfileFields, type ProfileFieldErrors } from "./profile-fields";
import type { InstructorProfileDraft } from "./types";

function draftFrom(profile: InstructorProfile | null): InstructorProfileDraft {
  return profile
    ? {
        headline: profile.headline,
        bio: profile.bio,
        expertise: profile.expertise,
        experienceYears: profile.experienceYears,
      }
    : { headline: "", bio: "", expertise: [], experienceYears: 0 };
}

function validate(draft: InstructorProfileDraft): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {};
  const headline = draft.headline.trim();
  const bio = draft.bio.trim();

  if (headline.length < 10) {
    errors.headline = "Headline needs at least 10 characters.";
  } else if (headline.length > 120) {
    errors.headline = "Headline must be 120 characters or fewer.";
  }

  if (bio.length < 40) {
    errors.bio = "Bio needs at least 40 characters so learners know what to expect.";
  } else if (bio.length > 1000) {
    errors.bio = "Bio must be 1000 characters or fewer.";
  }

  if (draft.expertise.length === 0) {
    errors.expertise = "Pick at least one topic.";
  } else if (draft.expertise.length > MAX_EXPERTISE_TOPICS) {
    errors.expertise = "Pick up to five topics.";
  }

  if (
    !Number.isInteger(draft.experienceYears) ||
    draft.experienceYears < 0 ||
    draft.experienceYears > 60
  ) {
    errors.experienceYears = "Enter a whole number between 0 and 60.";
  }

  return errors;
}

/**
 * Editable instructor profile with a live preview card. Saves through the
 * backend, which scopes the write to the signed-in instructor and audits it.
 */
export function ProfileEditor({
  profile,
  userName,
}: {
  profile: InstructorProfile | null;
  userName: string;
}) {
  const [draft, setDraft] = useState<InstructorProfileDraft>(() =>
    draftFrom(profile),
  );
  const [errors, setErrors] = useState<ProfileFieldErrors>({});
  const updateProfile = useUpdateInstructorProfile();
  const submitting = updateProfile.isPending;
  // Once saved, the response itself proves the profile exists even while the
  // query is refetching.
  const creating = !profile && !updateProfile.data;

  const errorMessage = updateProfile.error
    ? apiErrorMessage(
        updateProfile.error,
        "Could not save your profile. Please try again.",
      )
    : "";

  const update = (patch: Partial<InstructorProfileDraft>) =>
    setDraft((previous) => ({ ...previous, ...patch }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      await updateProfile.mutateAsync({
        headline: draft.headline.trim(),
        bio: draft.bio.trim(),
        expertise: draft.expertise,
        experienceYears: draft.experienceYears,
      });
      setDraft((current) => ({
        ...current,
        headline: current.headline.trim(),
        bio: current.bio.trim(),
      }));
      toast.success(creating ? "Profile created." : "Profile updated.");
    } catch {
      // The mutation holds the error; the banner inside the form renders it.
    }
  };

  const preview: InstructorProfile = {
    headline: draft.headline.trim() || "Your teaching headline will appear here",
    bio:
      draft.bio.trim() ||
      "Share what you have built, who you have taught, and what learners can expect from your courses.",
    expertise: draft.expertise,
    experienceYears: Number.isFinite(draft.experienceYears)
      ? draft.experienceYears
      : 0,
    status: "active",
    createdAt: profile?.createdAt ?? new Date().toISOString(),
    updatedAt: profile?.updatedAt ?? new Date().toISOString(),
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.65fr]">
      <section className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          Profile details
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Keep this current so learners know who is teaching them.
        </p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-6">
          {creating ? (
            <p className="flex items-start gap-2 rounded-2xl border border-primary/10 bg-primary-soft/60 px-4 py-3 text-sm leading-relaxed text-primary">
              <HiOutlineInformationCircle className="mt-0.5 size-4 shrink-0" />
              Your instructor profile isn&apos;t set up yet. Fill this in to
              create it.
            </p>
          ) : null}

          {errorMessage ? (
            <p
              role="alert"
              className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          ) : null}

          <ProfileFields
            draft={draft}
            errors={errors}
            onChange={update}
            disabled={submitting}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
            <p className="text-xs text-slate-400">
              Changes go live as soon as you save.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="button-3d inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-indigo-600 disabled:pointer-events-none disabled:opacity-60"
            >
              {submitting ? (
                "Saving..."
              ) : (
                <>
                  <HiOutlineCheck className="size-4" />
                  {creating ? "Create profile" : "Save changes"}
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      <aside className="space-y-4 lg:sticky lg:top-4">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-foreground">
            Live preview
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            This is how learners see you alongside your courses.
          </p>
        </div>
        <InstructorProfileCard name={userName} profile={preview} />
      </aside>
    </div>
  );
}
