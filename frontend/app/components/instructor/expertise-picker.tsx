import { HiOutlineCheck } from "react-icons/hi";
import { EXPERTISE_TOPICS, type ExpertiseTopic } from "@/lib/api/instructors";
import { cn } from "@/lib/utils";

export const MAX_EXPERTISE_TOPICS = 5;

/**
 * Toggleable expertise topic chips shared by onboarding and the profile
 * editor. Keeps the selection capped to the backend limit of five.
 */
export function ExpertisePicker({
  selected,
  onChange,
  disabled = false,
}: {
  selected: ExpertiseTopic[];
  onChange: (topics: ExpertiseTopic[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {EXPERTISE_TOPICS.map((topic) => {
        const isSelected = selected.includes(topic);
        const atLimit = !isSelected && selected.length >= MAX_EXPERTISE_TOPICS;
        const locked = disabled || atLimit;

        return (
          <button
            key={topic}
            type="button"
            aria-pressed={isSelected}
            disabled={locked}
            onClick={() =>
              onChange(
                isSelected
                  ? selected.filter((item) => item !== topic)
                  : [...selected, topic],
              )
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
              isSelected
                ? "border-primary/30 bg-primary-soft text-primary"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
              locked && "cursor-not-allowed opacity-50 hover:border-slate-200 hover:bg-white",
            )}
          >
            {isSelected && <HiOutlineCheck className="size-3.5" />}
            {topic}
          </button>
        );
      })}
    </div>
  );
}
