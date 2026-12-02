import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { caseRoute, caseStepRoute } from "@/lib/routes";
import { activeSteps, isCaseStep, stepLabels } from "@/lib/case-fields";
import { addResult, saveCaseBasis, saveCaseStory } from "@/server/actions/cases";
import { getMyCase } from "@/server/data/cases";
import { getMyProfile } from "@/server/data/profiles";
import { BasisForm } from "@/components/cases/basis-form";
import { BeforeAfter } from "@/components/cases/before-after";
import { ResultForm } from "@/components/cases/result-form";
import { ResultList } from "@/components/cases/result-list";
import { StoryForm } from "@/components/cases/story-form";
import { WizardSteps } from "@/components/cases/wizard-steps";
import { buttonStyles } from "@/components/ui/button";
import { ArrowLeftIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Case bewerken – Nudgit" };

const stepIntro = {
  basis: "Over welk project gaat dit bewijs?",
  verhaal: "Een goed verhaal maakt een cijfer pas indrukwekkend. Kort is prima, en alles is optioneel.",
  beelden: "Laat zien wat er veranderde. We verkleinen alles automatisch.",
  resultaten: "Het bewijs zelf: wat werd er beter, in cijfers? Vergelijk vóór en ná de livegang.",
} as const;

export default function CaseStepPage({ params }: PageProps<"/cases/[id]/stap/[stap]">) {
  return (
    <div className="max-w-2xl">
      <Suspense fallback={<div className="h-[32rem] animate-pulse rounded-md bg-muted" />}>
        <CaseStep params={params} />
      </Suspense>
    </div>
  );
}

async function CaseStep({ params }: Pick<PageProps<"/cases/[id]/stap/[stap]">, "params">) {
  const { id, stap } = await params;
  if (!isCaseStep(stap)) notFound();
  const [item, profile] = await Promise.all([getMyCase(id), getMyProfile()]);
  if (!item) notFound();

  const steps = activeSteps(profile.caseFields);
  // Stap uitgezet in Instellingen: terug naar de case.
  if (!steps.includes(stap)) redirect(caseRoute(item.id));
  const index = steps.indexOf(stap);
  const isLast = index === steps.length - 1;
  const prev = steps[index - 1];
  const backHref = prev ? caseStepRoute(item.id, prev) : undefined;

  return (
    <>
      <Link
        href={caseRoute(item.id)}
        className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeftIcon />
        <span className="max-w-[60vw] truncate">{item.title}</span>
      </Link>
      <div className="mt-6 mb-8">
        <WizardSteps steps={steps} current={stap} caseId={item.id} />
      </div>
      <h1 className="font-display text-4xl leading-none tracking-tight">{stepLabels[stap]}</h1>
      <p className="mt-1 mb-8 text-muted-foreground">{stepIntro[stap]}</p>

      {stap === "basis" && (
        <BasisForm
          action={saveCaseBasis.bind(null, item.id)}
          fields={profile.caseFields}
          isLast={isLast}
          defaults={{
            title: item.title,
            clientName: item.clientName ?? "",
            websiteUrl: item.websiteUrl ?? "",
            sector: item.sector ?? "",
            projectType: item.projectType ?? "",
          }}
        />
      )}

      {stap === "verhaal" && (
        <StoryForm
          action={saveCaseStory.bind(null, item.id)}
          fields={profile.caseFields}
          isLast={isLast}
          backHref={backHref}
          defaults={{
            problem: item.problem ?? "",
            approach: item.approach ?? "",
            role: item.role ?? "",
            duration: item.duration ?? "",
          }}
        />
      )}

      {stap === "beelden" && (
        <>
          <BeforeAfter images={item.images} caseId={item.id} userId={profile.id} />
          <StepLinks
            nextHref={isLast ? caseRoute(item.id) : caseStepRoute(item.id, steps[index + 1])}
            nextLabel={isLast ? "Klaar" : "Verder"}
            backHref={backHref}
          />
        </>
      )}

      {stap === "resultaten" && (
        <>
          {item.results.length > 0 && (
            <div className="mb-6">
              <ResultList results={item.results} editable />
            </div>
          )}
          <div className="rounded-md border border-border p-5 sm:p-6">
            <h2 className="mb-5 font-medium">
              {item.results.length > 0 ? "Nog een resultaat toevoegen" : "Je eerste resultaat"}
            </h2>
            <ResultForm action={addResult.bind(null, item.id)} isFirst={item.results.length === 0} />
          </div>
          <StepLinks
            nextHref={isLast ? caseRoute(item.id) : caseStepRoute(item.id, steps[index + 1])}
            nextLabel={item.results.length > 0 ? (isLast ? "Klaar" : "Verder") : "Sla over, later toevoegen"}
            primary={item.results.length > 0}
            backHref={backHref}
          />
        </>
      )}
    </>
  );
}

/** Onderkant van stappen die direct opslaan (beelden, resultaten): alleen navigeren. */
function StepLinks({
  nextHref,
  nextLabel,
  backHref,
  primary = true,
}: {
  nextHref: string;
  nextLabel: string;
  backHref?: string;
  primary?: boolean;
}) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
      <Link href={nextHref} className={buttonStyles(primary ? "primary" : "secondary")}>
        {nextLabel}
      </Link>
      {backHref && (
        <Link href={backHref} className={buttonStyles("ghost", "ml-auto text-muted-foreground")}>
          <ArrowLeftIcon />
          Vorige
        </Link>
      )}
    </div>
  );
}
