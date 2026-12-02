"use client";

import { useActionState } from "react";
import { initialFormState, type FormState } from "@/lib/form-state";
import type { EnabledFields } from "@/lib/case-fields";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { TextareaField } from "@/components/ui/textarea-field";
import { WizardActions } from "./wizard-actions";

type StoryField = "duration" | "problem" | "approach" | "role";
type StoryAction = (prev: FormState<StoryField>, formData: FormData) => Promise<FormState<StoryField>>;

export function StoryForm({
  action,
  fields,
  isLast,
  backHref,
  defaults,
}: {
  action: StoryAction;
  fields: EnabledFields;
  isLast: boolean;
  backHref?: string;
  defaults: Partial<Record<StoryField, string>>;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const values = { ...defaults, ...state.values };

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      {state.message && <Alert>{state.message}</Alert>}
      {fields.problem && (
        <TextareaField
          label="Wat was het probleem?"
          name="problem"
          optional
          maxLength={2000}
          autoFocus={!defaults.problem}
          hint="Wat ging er mis vóór jouw ontwerp? Denk aan klachten, weinig aanvragen of een verouderde uitstraling."
          defaultValue={values.problem}
          error={state.fieldErrors?.problem}
        />
      )}
      {fields.approach && (
        <TextareaField
          label="Wat heb je gedaan?"
          name="approach"
          optional
          maxLength={2000}
          hint="Je aanpak in een paar zinnen: onderzoek, keuzes en waarom die werkten."
          defaultValue={values.approach}
          error={state.fieldErrors?.approach}
        />
      )}
      {fields.role && (
        <TextareaField
          label="Wat was jouw rol?"
          name="role"
          optional
          maxLength={1000}
          rows={2}
          hint="Bijvoorbeeld: UX en visual design, samen met een developer."
          defaultValue={values.role}
          error={state.fieldErrors?.role}
        />
      )}
      {fields.duration && (
        <Field
          label="Looptijd"
          name="duration"
          optional
          autoComplete="off"
          maxLength={40}
          placeholder="Bijvoorbeeld: 6 weken"
          className="sm:max-w-xs"
          defaultValue={values.duration}
          error={state.fieldErrors?.duration}
        />
      )}
      <WizardActions isLast={isLast} backHref={backHref} />
    </form>
  );
}
