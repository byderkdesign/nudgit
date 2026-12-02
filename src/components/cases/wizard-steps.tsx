import Link from "next/link";
import { cn } from "@/lib/cn";
import { caseStepRoute } from "@/lib/routes";
import { stepLabels, type CaseStep } from "@/lib/case-fields";

/** Voortgang van de wizard. Opgeslagen stappen zijn aanklikbaar. */
export function WizardSteps({
  steps,
  current,
  caseId,
}: {
  steps: CaseStep[];
  current: CaseStep;
  caseId: string | null;
}) {
  const currentIndex = steps.indexOf(current);
  return (
    <nav aria-label="Stappen">
      <ol className="flex items-center gap-2 text-sm">
        {steps.map((step, index) => {
          const state = index < currentIndex ? "done" : index === currentIndex ? "current" : "todo";
          const content = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums",
                  state === "current" && "bg-foreground text-background",
                  state === "done" && "bg-success-muted text-success",
                  state === "todo" && "ring-1 ring-border text-muted-foreground",
                )}
              >
                {state === "done" ? "✓" : index + 1}
              </span>
              <span className={cn(state === "current" ? "font-medium text-foreground" : "text-muted-foreground", "hidden sm:inline")}>
                {stepLabels[step]}
              </span>
              <span className="sr-only sm:hidden">{stepLabels[step]}</span>
              {state === "done" && <span className="sr-only"> (opgeslagen)</span>}
            </>
          );
          return (
            <li key={step} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true" className="h-px w-4 bg-border sm:w-8" />}
              {caseId && state !== "current" ? (
                <Link
                  href={caseStepRoute(caseId, step)}
                  className="flex items-center gap-2 rounded-full pr-1 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {content}
                </Link>
              ) : (
                <span aria-current={state === "current" ? "step" : undefined} className="flex items-center gap-2 pr-1">
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-muted-foreground sm:hidden">
        Stap {currentIndex + 1} van {steps.length}: <span className="font-medium text-foreground">{stepLabels[current]}</span>
      </p>
    </nav>
  );
}
