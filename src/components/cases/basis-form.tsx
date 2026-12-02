"use client";

import { useActionState, useId } from "react";
import { initialFormState, type FormState } from "@/lib/form-state";
import { projectTypeLabels, projectTypes, sectorSuggestions, type EnabledFields } from "@/lib/case-fields";
import { Alert } from "@/components/ui/alert";
import { ChoiceChips } from "@/components/ui/choice-chips";
import { Field } from "@/components/ui/field";
import { WizardActions } from "./wizard-actions";

type BasisField = "title" | "clientName" | "websiteUrl" | "sector" | "projectType";
type BasisAction = (prev: FormState<BasisField>, formData: FormData) => Promise<FormState<BasisField>>;

type BasisFormProps = {
  action: BasisAction;
  fields: EnabledFields;
  isLast: boolean;
  /** Bij een nieuwe case. */
  cancelHref?: string;
  defaults?: Partial<Record<BasisField, string>>;
};

export function BasisForm({ action, fields, isLast, cancelHref, defaults }: BasisFormProps) {
  const [state, formAction] = useActionState(action, initialFormState);
  const values = { ...defaults, ...state.values };
  const sectorListId = useId();

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      {state.message && <Alert>{state.message}</Alert>}
      <Field
        label="Projectnaam"
        name="title"
        required
        autoFocus={!defaults?.title}
        autoComplete="off"
        maxLength={120}
        hint={defaults?.title ? undefined : "Bijvoorbeeld: Nieuwe webshop voor Bakkerij Jansen"}
        defaultValue={values.title}
        error={state.fieldErrors?.title}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label="Klant"
          name="clientName"
          optional
          autoComplete="organization"
          maxLength={120}
          defaultValue={values.clientName}
          error={state.fieldErrors?.clientName}
        />
        <Field
          label="Website"
          name="websiteUrl"
          optional
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="bakkerijjansen.nl"
          defaultValue={values.websiteUrl}
          error={state.fieldErrors?.websiteUrl}
        />
      </div>
      {fields.sector && (
        <>
          <Field
            label="Sector"
            name="sector"
            optional
            autoComplete="off"
            maxLength={60}
            list={sectorListId}
            placeholder="Kies of typ een sector"
            hint="Hiermee filteren bezoekers straks je portfolio op hun branche."
            defaultValue={values.sector}
            error={state.fieldErrors?.sector}
          />
          <datalist id={sectorListId}>
            {sectorSuggestions.map((sector) => (
              <option key={sector} value={sector} />
            ))}
          </datalist>
        </>
      )}
      {fields.projectType && (
        <ChoiceChips
          legend="Type project"
          optional
          name="projectType"
          defaultValue={values.projectType}
          error={state.fieldErrors?.projectType}
          options={projectTypes.map((type) => ({ value: type, label: projectTypeLabels[type] }))}
        />
      )}
      <WizardActions isLast={isLast} cancelHref={cancelHref} />
    </form>
  );
}
