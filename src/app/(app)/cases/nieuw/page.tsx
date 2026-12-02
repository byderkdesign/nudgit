import type { Metadata } from "next";
import { Suspense } from "react";
import { routes } from "@/lib/routes";
import { activeSteps } from "@/lib/case-fields";
import { createCase } from "@/server/actions/cases";
import { getMyProfile } from "@/server/data/profiles";
import { BackLink } from "@/components/cases/back-link";
import { BasisForm } from "@/components/cases/basis-form";
import { WizardSteps } from "@/components/cases/wizard-steps";

export const metadata: Metadata = { title: "Nieuwe case – Nudgit" };

export default function NewCasePage() {
  return (
    <div className="max-w-2xl">
      <BackLink />
      <h1 className="mt-6 font-display text-5xl leading-none tracking-tight">Nieuwe case</h1>
      <p className="mt-1 text-muted-foreground">
        Een paar korte stappen. Elke stap wordt bewaard, dus stoppen mag altijd.
      </p>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-md bg-muted" />}>
        <NewCaseWizard />
      </Suspense>
    </div>
  );
}

async function NewCaseWizard() {
  const { caseFields } = await getMyProfile();
  const steps = activeSteps(caseFields);
  return (
    <>
      <div className="mt-8 mb-8">
        <WizardSteps steps={steps} current="basis" caseId={null} />
      </div>
      <BasisForm action={createCase} fields={caseFields} isLast={steps.length === 1} cancelHref={routes.app} />
    </>
  );
}
