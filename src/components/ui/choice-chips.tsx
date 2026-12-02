import { cn } from "@/lib/cn";

type ChoiceChipsProps = {
  legend: string;
  optional?: boolean;
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  error?: string;
};

/** Keuze uit een paar opties als klikbare chips (radio's, dus toetsenbord werkt). */
export function ChoiceChips({ legend, optional, name, options, defaultValue = "", error }: ChoiceChipsProps) {
  return (
    <fieldset aria-invalid={error ? true : undefined}>
      <legend className="mb-1.5 text-sm font-medium">
        {legend}
        {optional && <span className="font-normal text-muted-foreground"> (optioneel)</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "cursor-pointer rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground transition",
              "hover:border-border-strong hover:text-foreground",
              "has-checked:border-foreground has-checked:bg-foreground has-checked:text-background",
              "has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={defaultValue === option.value}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}
