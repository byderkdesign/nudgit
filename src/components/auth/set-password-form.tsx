"use client";

import { useActionState, useState } from "react";
import { setNewPassword } from "@/server/actions/auth";
import { initialFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function SetPasswordForm() {
  const [state, action, pending] = useActionState(setNewPassword, initialFormState);
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {state.message && <Alert>{state.message}</Alert>}
      <Field
        label="Nieuw wachtwoord"
        name="password"
        type={visible ? "text" : "password"}
        autoComplete="new-password"
        required
        autoFocus
        minLength={10}
        hint="Minimaal 10 tekens. Een zin van een paar woorden werkt goed."
        error={state.fieldErrors?.password}
      />
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="size-4" />
        Wachtwoord tonen
      </label>
      <Button type="submit" pending={pending} className="mt-2 w-full">
        {pending ? "Opslaan…" : "Wachtwoord opslaan"}
      </Button>
    </form>
  );
}
