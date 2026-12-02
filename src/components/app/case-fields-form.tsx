"use client";

import { useActionState } from "react";
import { initialFormState } from "@/lib/form-state";
import { caseFieldKeys, caseFields, stepLabels, caseSteps, type EnabledFields } from "@/lib/case-fields";
import { updateCaseFieldSettings } from "@/server/actions/cases";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function CaseFieldsForm({ enabled }: { enabled: EnabledFields }) {
  const [state, action, pending] = useActionState(updateCaseFieldSettings, initialFormState);

  return (
    <form action={action} className="flex max-w-xl flex-col gap-6">
      {state.message && <Alert tone={state.status === "success" ? "success" : "error"}>{state.message}</Alert>}
      {caseSteps.map((step) => {
        const keys = caseFieldKeys.filter((key) => caseFields[key].step === step);
        return (
          <fieldset key={step}>
            <legend className="mb-2 text-sm font-medium text-muted-foreground">{stepLabels[step]}</legend>
            <div className="divide-y divide-border rounded-md border border-border">
              {step === "basis" && (
                <div className="flex items-start gap-3 px-4 py-3 text-sm">
                  <input type="checkbox" checked disabled aria-label="Projectnaam (altijd aan)" className="mt-0.5 size-4" />
                  <div>
                    <p className="font-medium">Projectnaam, klant en website</p>
                    <p className="text-muted-foreground">Staan altijd aan. Alleen de naam is verplicht.</p>
                  </div>
                </div>
              )}
              {keys.map((key) => (
                <label key={key} className="flex cursor-pointer items-start gap-3 px-4 py-3 text-sm hover:bg-surface">
                  <input
                    type="checkbox"
                    name="enabled"
                    value={key}
                    defaultChecked={enabled[key]}
                    className="mt-0.5 size-4 accent-[var(--foreground)]"
                  />
                  <span>
                    <span className="block font-medium">{caseFields[key].label}</span>
                    <span className="block text-muted-foreground">{caseFields[key].description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
      <div>
        <Button type="submit" pending={pending}>
          {pending ? "Opslaan…" : "Opslaan"}
        </Button>
      </div>
    </form>
  );
}
