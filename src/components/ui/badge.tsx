import { cn } from "@/lib/cn";

type BadgeProps = {
  tone?: "neutral" | "success";
  children: React.ReactNode;
  className?: string;
};

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tone === "success" ? "bg-success-muted text-success" : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
