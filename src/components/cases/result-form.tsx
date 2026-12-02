"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { initialFormState, type FormState } from "@/lib/form-state";
import { parseDutchNumber } from "@/lib/number";
import {
  formatValue,
  guessHigherIsBetter,
  metricSuggestions,
  resultUnits,
  unitLabels,
  type ResultUnit,
} from "@/lib/results";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { PlusIcon } from "@/components/ui/icons";
import { ResultChange } from "./result-change";

type ResultField = "label" | "unit" | "beforeValue" | "afterValue" | "higherIsBetter" | "period";
type ResultAction = (prev: FormState<ResultField>, formData: FormData) => Promise<FormState<ResultField>>;

type Draft = {
  label: string;
  unit: ResultUnit;
  before: string;
  after: string;
  higherIsBetter: boolean;
  period: string;
};
const emptyDraft: Draft = { label: "", unit: "percent", before: "", after: "", higherIsBetter: true, period: "" };

export function ResultForm({ action, isFirst }: { action: ResultAction; isFirst: boolean }) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  // Onthoud of de gebruiker de richting zelf koos; dan niet meer automatisch aanpassen.
  const [directionTouched, setDirectionTouched] = useState(false);
  const labelRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const [state, formAction, pending] = useActionState<FormState<ResultField>, FormData>(
    async (prev, formData) => {
      const result = await action(prev, formData);
      // Na een geslaagde toevoeging: alles leeg voor het volgende resultaat.
      if (result.status === "success") {
        setDraft(emptyDraft);
        setDirectionTouched(false);
      }
      return result;
    },
    initialFormState,
  );

  // ...en de focus terug naar het eerste veld.
  useEffect(() => {
    if (state.status === "success") labelRef.current?.focus();
  }, [state]);

  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));

  function onLabelChange(label: string) {
    const suggestion = metricSuggestions.find((s) => s.label.toLowerCase() === label.trim().toLowerCase());
    set({
      label,
      ...(suggestion ? { unit: suggestion.unit } : {}),
      ...(directionTouched ? {} : { higherIsBetter: guessHigherIsBetter(label) }),
    });
  }

  const before = parseDutchNumber(draft.before);
  const after = parseDutchNumber(draft.after);
  const preview =
    before !== null && after !== null
      ? { unit: draft.unit, beforeValue: before, afterValue: after, higherIsBetter: draft.higherIsBetter }
      : null;

  const error = state.status === "error" ? state : null;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {state.message && (
        <Alert tone={state.status === "success" ? "success" : "error"}>{state.message}</Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
        <Field
          ref={labelRef}
          label="Wat heb je gemeten?"
          name="label"
          required
          autoComplete="off"
          maxLength={80}
          list={listId}
          placeholder="Bijvoorbeeld conversieratio"
          autoFocus={isFirst}
          value={draft.label}
          onChange={(e) => onLabelChange(e.target.value)}
          error={error?.fieldErrors?.label}
        />
        <datalist id={listId}>
          {metricSuggestions.map((s) => (
            <option key={s.label} value={s.label} />
          ))}
        </datalist>
        <SelectField
          label="Eenheid"
          name="unit"
          value={draft.unit}
          onChange={(e) => set({ unit: e.target.value as ResultUnit })}
          error={error?.fieldErrors?.unit}
        >
          {resultUnits.map((unit) => (
            <option key={unit} value={unit}>
              {unitLabels[unit]}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Field
          label="Vóór je ontwerp"
          name="beforeValue"
          required
          inputMode="decimal"
          autoComplete="off"
          placeholder={draft.unit === "euro" ? "Bijv. 1.250" : "Bijv. 2,1"}
          value={draft.before}
          onChange={(e) => set({ before: e.target.value })}
          error={error?.fieldErrors?.beforeValue}
        />
        <Field
          label="Ná je ontwerp"
          name="afterValue"
          required
          inputMode="decimal"
          autoComplete="off"
          placeholder={draft.unit === "euro" ? "Bijv. 1.900" : "Bijv. 3,4"}
          value={draft.after}
          onChange={(e) => set({ after: e.target.value })}
          error={error?.fieldErrors?.afterValue}
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">Wat is beter?</legend>
        <div className="inline-flex w-full rounded-md border border-border p-1 sm:w-auto sm:self-start">
          {[
            { value: true, label: "Hoger is beter" },
            { value: false, label: "Lager is beter" },
          ].map((option) => (
            <label
              key={String(option.value)}
              className="flex-1 cursor-pointer rounded-[calc(var(--radius)-4px)] px-3 py-2 text-center text-sm font-medium text-muted-foreground transition has-checked:bg-muted has-checked:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring sm:flex-none"
            >
              <input
                type="radio"
                name="higherIsBetter"
                value={String(option.value)}
                checked={draft.higherIsBetter === option.value}
                onChange={() => {
                  setDirectionTouched(true);
                  set({ higherIsBetter: option.value });
                }}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        label="Periode"
        name="period"
        optional
        autoComplete="off"
        maxLength={80}
        placeholder="Bijvoorbeeld: 3 maanden na livegang"
        value={draft.period}
        onChange={(e) => set({ period: e.target.value })}
        error={error?.fieldErrors?.period}
      />

      <div
        aria-live="polite"
        className="flex min-h-16 items-center justify-between gap-4 rounded-md bg-surface px-4 py-3 ring-1 ring-border"
      >
        {preview ? (
          <>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Voorbeeld</p>
              <p className="truncate text-sm">
                {draft.label.trim() || "Resultaat"}:{" "}
                <span className="tabular-nums text-muted-foreground">
                  {formatValue(preview.beforeValue, preview.unit)} → {formatValue(preview.afterValue, preview.unit)}
                </span>
              </p>
            </div>
            <ResultChange result={preview} />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Vul beide waarden in, dan zie je hier direct het resultaat.</p>
        )}
      </div>

      <div>
        <Button type="submit" pending={pending}>
          {!pending && <PlusIcon />}
          {pending ? "Toevoegen…" : "Resultaat toevoegen"}
        </Button>
      </div>
    </form>
  );
}
