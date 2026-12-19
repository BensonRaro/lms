import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ExpertisePicker } from "./expertise-picker";
import type { InstructorProfileDraft } from "./types";

export type ProfileFieldErrors = Partial<
  Record<keyof InstructorProfileDraft, string>
>;

/**
 * The instructor profile form fields: headline, expertise topics, bio and
 * years of experience, with labels, counters and inline validation messages.
 */
export function ProfileFields({
  draft,
  errors,
  onChange,
  disabled,
}: {
  draft: InstructorProfileDraft;
  errors: ProfileFieldErrors;
  onChange: (patch: Partial<InstructorProfileDraft>) => void;
  disabled: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="space-y-6">
      <div>
        <div className="flex items-end justify-between gap-4">
          <label
            htmlFor="profile-headline"
            className="text-sm font-semibold text-slate-700"
          >
            Teaching headline
          </label>
          <span className="text-xs text-slate-400">
            {draft.headline.length}/120
          </span>
        </div>
        <Input
          id="profile-headline"
          value={draft.headline}
          maxLength={120}
          onChange={(event) => onChange({ headline: event.target.value })}
          placeholder="I help beginners ship their first React app"
          aria-invalid={errors.headline ? true : undefined}
          aria-describedby={
            errors.headline ? "profile-headline-error" : undefined
          }
          className="mt-2"
        />
        {errors.headline && (
          <p
            id="profile-headline-error"
            className="mt-2 text-xs font-medium text-red-600"
          >
            {errors.headline}
          </p>
        )}
      </div>

      <div
        role="group"
        aria-labelledby="profile-expertise-label"
        aria-describedby={
          errors.expertise
            ? "profile-expertise-error"
            : "profile-expertise-hint"
        }
      >
        <p
          id="profile-expertise-label"
          className="text-sm font-semibold text-slate-700"
        >
          What you teach
        </p>
        <p id="profile-expertise-hint" className="mt-1 text-xs text-slate-500">
          Pick up to five topics. This is how learners find you.
        </p>
        <div className="mt-3">
          <ExpertisePicker
            selected={draft.expertise}
            onChange={(expertise) => onChange({ expertise })}
            disabled={disabled}
          />
        </div>
        {errors.expertise && (
          <p
            id="profile-expertise-error"
            className="mt-2 text-xs font-medium text-red-600"
          >
            {errors.expertise}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-end justify-between gap-4">
          <label
            htmlFor="profile-bio"
            className="text-sm font-semibold text-slate-700"
          >
            About you
          </label>
          <span className="text-xs text-slate-400">
            {draft.bio.length}/1000
          </span>
        </div>
        <Textarea
          id="profile-bio"
          value={draft.bio}
          maxLength={1000}
          rows={6}
          onChange={(event) => onChange({ bio: event.target.value })}
          placeholder="What you've built, who you've taught, and what a learner should expect from your courses."
          aria-invalid={errors.bio ? true : undefined}
          aria-describedby={errors.bio ? "profile-bio-error" : undefined}
          className="mt-2"
        />
        {errors.bio && (
          <p
            id="profile-bio-error"
            className="mt-2 text-xs font-medium text-red-600"
          >
            {errors.bio}
          </p>
        )}
      </div>

      <div className="max-w-xs">
        <label
          htmlFor="profile-experience"
          className="text-sm font-semibold text-slate-700"
        >
          Years of experience
        </label>
        <div className="mt-2 flex items-center gap-3">
          <Input
            id="profile-experience"
            type="number"
            min={0}
            max={60}
            step={1}
            value={draft.experienceYears}
            onChange={(event) =>
              onChange({ experienceYears: Number(event.target.value) })
            }
            aria-invalid={errors.experienceYears ? true : undefined}
            aria-describedby={
              errors.experienceYears ? "profile-experience-error" : undefined
            }
          />
          <span className="shrink-0 text-sm text-slate-500">years</span>
        </div>
        {errors.experienceYears && (
          <p
            id="profile-experience-error"
            className="mt-2 text-xs font-medium text-red-600"
          >
            {errors.experienceYears}
          </p>
        )}
      </div>
    </fieldset>
  );
}
