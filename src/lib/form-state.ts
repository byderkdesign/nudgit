/** Standaardvorm voor het resultaat van een Server Action met een formulier. */
export type FormState<Field extends string = string> = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  /** Ingevulde waarden terugsturen zodat de gebruiker niets opnieuw hoeft te typen. */
  values?: Partial<Record<Field, string>>;
};

export const initialFormState: FormState = { status: "idle" };

/** Zet zod-fouten om naar één melding per veld. */
export function toFieldErrors<Field extends string>(
  issues: { path: PropertyKey[]; message: string }[],
): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  for (const issue of issues) {
    const key = String(issue.path[0]) as Field;
    errors[key] ??= issue.message;
  }
  return errors;
}
