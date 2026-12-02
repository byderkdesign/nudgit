import { cn } from "@/lib/cn";
import { computeChange, type ResultValues } from "@/lib/results";

const toneClass = {
  positive: "text-success",
  negative: "text-danger",
  neutral: "text-muted-foreground",
} as const;

const toneLabel = {
  positive: "verbetering",
  negative: "verslechtering",
  neutral: "geen verandering",
} as const;

const sizeClass = {
  sm: "text-2xl",
  md: "text-4xl",
  lg: "text-6xl",
  xl: "text-7xl sm:text-8xl",
} as const;

/** De verandering als krantenkop: groot serif-cijfer, bijv. "+62%". */
export function ResultChange({
  result,
  size = "md",
  className,
}: {
  result: ResultValues;
  size?: keyof typeof sizeClass;
  className?: string;
}) {
  const change = computeChange(result);
  return (
    <span
      className={cn(
        "inline-block font-display leading-[0.9] tracking-tight tabular-nums",
        sizeClass[size],
        toneClass[change.tone],
        className,
      )}
    >
      {change.headline}
      <span className="sr-only"> {toneLabel[change.tone]}</span>
    </span>
  );
}
