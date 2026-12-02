"use client";

import { useEffect, useRef, useState } from "react";
import { deleteCase } from "@/server/actions/cases";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { TrashIcon } from "@/components/ui/icons";

/** Verwijderen in twee stappen, zonder browser-popup. */
export function DeleteCase({ caseId, title }: { caseId: string; title: string }) {
  const [confirming, setConfirming] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  if (!confirming) {
    return (
      <Button variant="secondary" className="text-danger" onClick={() => setConfirming(true)}>
        <TrashIcon />
        Case verwijderen
      </Button>
    );
  }

  return (
    <form
      action={deleteCase}
      role="alertdialog"
      aria-labelledby="verwijder-titel"
      className="rounded-md bg-danger-muted p-4"
      onKeyDown={(e) => e.key === "Escape" && setConfirming(false)}
    >
      <input type="hidden" name="caseId" value={caseId} />
      <p id="verwijder-titel" className="text-sm font-medium text-danger">
        “{title}” en alle resultaten definitief verwijderen? Dit kun je niet ongedaan maken.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <SubmitButton className="bg-danger text-danger-foreground hover:opacity-90" pendingLabel="Verwijderen…">
          Ja, verwijderen
        </SubmitButton>
        <Button ref={cancelRef} type="button" variant="secondary" onClick={() => setConfirming(false)}>
          Annuleren
        </Button>
      </div>
    </form>
  );
}
