"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";

type TextareaFieldProps = Omit<React.ComponentProps<"textarea">, "defaultValue"> & {
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  defaultValue?: string;
  maxLength: number;
};

/** Tekstvak dat meegroeit met de inhoud en een teller toont vlak voor de limiet. */
export function TextareaField({
  label,
  optional,
  hint,
  error,
  id,
  className,
  defaultValue = "",
  maxLength,
  onChange,
  ...props
}: TextareaFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const [length, setLength] = useState(defaultValue.length);
  const nearLimit = length > maxLength * 0.8;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optioneel)</span>}
      </label>
      {hint && (
        <p id={hintId} className="-mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <textarea
        id={inputId}
        rows={4}
        maxLength={maxLength}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        onChange={(e) => {
          setLength(e.target.value.length);
          onChange?.(e);
        }}
        className={cn(
          "min-h-28 resize-y rounded-md border border-border bg-background px-3 py-2.5 text-base leading-relaxed [field-sizing:content] sm:text-sm",
          "placeholder:text-muted-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "aria-invalid:border-danger",
          className,
        )}
        {...props}
      />
      <div className="flex justify-between gap-3 text-sm">
        {error ? (
          <p id={errorId} className="text-danger">
            {error}
          </p>
        ) : (
          <span />
        )}
        {nearLimit && (
          <span className="tabular-nums text-muted-foreground" aria-live="polite">
            {length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
