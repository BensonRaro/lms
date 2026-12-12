import { HiOutlineStar, HiStar } from "react-icons/hi";
import { cn } from "@/lib/utils";

/**
 * Read-only star row. The numeric average is always shown next to it, so color
 * and shape are never the only signal.
 */
export function ReviewStars({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const filled = Math.round(value);

  return (
    <span
      aria-hidden
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {[1, 2, 3, 4, 5].map((star) =>
        star <= filled ? (
          <HiStar key={star} className="size-4 text-amber-400" />
        ) : (
          <HiOutlineStar key={star} className="size-4 text-amber-300/70" />
        ),
      )}
    </span>
  );
}
