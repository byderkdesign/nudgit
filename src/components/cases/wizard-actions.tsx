"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { Button, buttonStyles } from "@/components/ui/button";
import { ArrowLeftIcon } from "@/components/ui/icons";

/**
 * Knoppen onder een wizardstap. "Verder" staat als eerste in de DOM,
 * zodat Enter in een veld altijd doorgaat naar de volgende stap.
 */
export function WizardActions({
  isLast,
  backHref,
  cancelHref,
}: {
  isLast: boolean;
  backHref?: string;
  /** Alleen bij een nieuwe case: er is nog niets om naar terug te gaan. */
  cancelHref?: string;
}) {
  const { pending, data } = useFormStatus();
  const intent = pending ? data?.get("intent") : null;

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
      <Button type="submit" name="intent" value="next" pending={intent === "next"} disabled={pending}>
        {intent === "next" ? "Opslaan…" : isLast ? "Opslaan en afronden" : "Opslaan en verder"}
      </Button>
      {!cancelHref && !isLast && (
        <Button type="submit" name="intent" value="close" variant="ghost" pending={intent === "close"} disabled={pending}>
          {intent === "close" ? "Opslaan…" : "Opslaan en later verder"}
        </Button>
      )}
      {cancelHref && (
        <Link href={cancelHref} className={buttonStyles("ghost")}>
          Annuleren
        </Link>
      )}
      {backHref && (
        <Link href={backHref} className={buttonStyles("ghost", "ml-auto text-muted-foreground")}>
          <ArrowLeftIcon />
          Vorige
        </Link>
      )}
    </div>
  );
}
