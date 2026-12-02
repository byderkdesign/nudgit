"use client";

import Link from "next/link";
import { useActionState } from "react";
import { initialFormState, type FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

type CaseField = "title" | "clientName" | "websiteUrl";
type CaseAction = (prev: FormState<CaseField>, formData: FormData) => Promise<FormState<CaseField>>;

type CaseFormProps = {
  action: CaseAction;
  mode: "create" | "edit";
  defaults?: { title: string; clientName: string; websiteUrl: string };
};

export function CaseForm({ action, mode, defaults }: CaseFormProps) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const values = state.values ?? defaults;

  return (
    <form action={formAction} className="flex max-w-lg flex-col gap-5" noValidate>
      {state.message && (
        <Alert tone={state.status === "success" ? "success" : "error"}>{state.message}</Alert>
      )}
      <Field
        label="Projectnaam"
        name="title"
        required
        autoFocus={mode === "create"}
        autoComplete="off"
        maxLength={120}
        hint={mode === "create" ? "Bijvoorbeeld: Nieuwe webshop voor Bakkerij Jansen" : undefined}
        defaultValue={values?.title}
        error={state.fieldErrors?.title}
      />
      <Field
        label="Klant"
        name="clientName"
        optional
        autoComplete="organization"
        maxLength={120}
        defaultValue={values?.clientName}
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
        hint="Het adres van het live project. https:// mag je weglaten."
        defaultValue={values?.websiteUrl}
        error={state.fieldErrors?.websiteUrl}
      />
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" pending={pending}>
          {mode === "create" ? (pending ? "Aanmaken…" : "Case aanmaken") : pending ? "Opslaan…" : "Opslaan"}
        </Button>
        {mode === "create" && (
          <Link href={routes.app} className={buttonStyles("ghost")}>
            Annuleren
          </Link>
        )}
      </div>
    </form>
  );
}
