import { useId } from "react";
import { cn } from "@/lib/cn";

type FieldProps = React.ComponentProps<"input"> & {
  label: string;
  /** Toont "(optioneel)" achter het label. */
  optional?: boolean;
  hint?: string;
  error?: string;
};

/**
 * Invoerveld met label, hulptekst en foutmelding, correct gekoppeld
 * voor screenreaders (aria-invalid + aria-describedby).
 */
export function Field({ label, optional, hint, error, id, className, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optioneel)</span>}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={cn(
          "h-11 rounded-md border border-border bg-background px-3 text-base sm:text-sm",
          "placeholder:text-muted-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "aria-invalid:border-danger",
          className,
        )}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
