import { cn } from "@/lib/cn";
import { computeChange, type ResultValues } from "@/lib/results";
import { MinusIcon, TrendDownIcon, TrendUpIcon } from "@/components/ui/icons";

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

/** De verandering als groot getal met pijl, bijv. "↗ +62%". */
export function ResultChange({
  result,
  size = "md",
  className,
}: {
  result: ResultValues;
  size?: "md" | "lg";
  className?: string;
}) {
  const change = computeChange(result);
  const Icon = change.direction === "up" ? TrendUpIcon : change.direction === "down" ? TrendDownIcon : MinusIcon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-semibold tabular-nums tracking-tight",
        size === "lg" ? "text-3xl" : "text-lg",
        toneClass[change.tone],
        className,
      )}
    >
      <Icon className={size === "lg" ? "size-6" : "size-4"} />
      {change.headline}
      <span className="sr-only"> {toneLabel[change.tone]}</span>
    </span>
  );
}
