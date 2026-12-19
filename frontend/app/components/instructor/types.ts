import type { ExpertiseTopic } from "@/lib/api/instructors";

/**
 * Shape of the onboarding wizard while it is being filled in. It becomes an
 * `InstructorOnboardingPayload` once submitted.
 */
export type OnboardingDraft = {
  headline: string;
  bio: string;
  expertise: ExpertiseTopic[];
  experienceYears: number;
};

/** Editable state of the instructor profile page; same shape as onboarding. */
export type InstructorProfileDraft = OnboardingDraft;
