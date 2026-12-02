import { useId } from "react";
import { cn } from "@/lib/cn";

type SelectFieldProps = React.ComponentProps<"select"> & {
  label: string;
  error?: string;
};

/** Native select met label en foutmelding; werkt overal, ook met toetsenbord en screenreader. */
export function SelectField({ label, error, id, className, children, ...props }: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = error ? `${selectId}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={cn(
          "h-11 rounded-md border border-border bg-background px-3 text-base sm:text-sm",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "aria-invalid:border-danger",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
