import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { caseStepRoute } from "@/lib/routes";
import { formatRelativeTime } from "@/lib/relative-time";
import {
  activeSteps,
  caseFieldKeys,
  caseFields,
  projectTypeLabels,
  stepLabels,
  type CaseFieldKey,
  type CaseStep,
  type EnabledFields,
} from "@/lib/case-fields";
import { getMyCase, type CaseDetail } from "@/server/data/cases";
import { getMyProfile } from "@/server/data/profiles";
import { BackLink } from "@/components/cases/back-link";
import { DeleteCase } from "@/components/cases/delete-case";
import { ResultList } from "@/components/cases/result-list";
import { BeforeAfter } from "@/components/cases/before-after";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { ArrowRightIcon, ExternalIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Case – Nudgit" };

export default function CasePage({ params }: PageProps<"/cases/[id]">) {
  return (
    <>
      <BackLink />
      <Suspense fallback={<CaseSkeleton />}>
        <CaseOverview params={params} />
      </Suspense>
    </>
  );
}

function isFilled(item: CaseDetail, key: CaseFieldKey) {
  if (key === "results") return item.results.length > 0;
  if (key === "screenshots") return item.images.length > 0;
  return Boolean(item[key]);
}

async function CaseOverview({ params }: Pick<PageProps<"/cases/[id]">, "params">) {
  await connection();
  const { id } = await params;
  const [item, profile] = await Promise.all([getMyCase(id), getMyProfile()]);
  if (!item) notFound();

  const fields = profile.caseFields;
  const steps = activeSteps(fields);
  const used = caseFieldKeys.filter((key) => fields[key]);
  const filled = used.filter((key) => isFilled(item, key));
  const firstOpen = used.find((key) => !isFilled(item, key));
  const host = item.websiteUrl ? new URL(item.websiteUrl).host.replace(/^www\./, "") : null;

  return (
    <div className="max-w-3xl">
      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{item.status === "published" ? "Live" : "Concept"}</Badge>
          {fields.sector && item.sector && <Badge>{item.sector}</Badge>}
          {fields.projectType && item.projectType && <Badge>{projectTypeLabels[item.projectType]}</Badge>}
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{item.title}</h1>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          {item.clientName && <span>{item.clientName}</span>}
          {item.clientName && host && <span aria-hidden="true">·</span>}
          {item.websiteUrl && host && (
            <a
              href={item.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {host}
              <ExternalIcon className="size-3.5" />
              <span className="sr-only">(opent in nieuw tabblad)</span>
            </a>
          )}
          {(item.clientName || host) && <span aria-hidden="true">·</span>}
          <span>Bijgewerkt {formatRelativeTime(item.updatedAt)}</span>
        </p>
      </header>

      {firstOpen && (
        <Completeness
          filled={filled.length}
          total={used.length}
          nextLabel={caseFields[firstOpen].label}
          href={caseStepRoute(item.id, caseFields[firstOpen].step)}
        />
      )}

      <div className="mt-8 flex flex-col gap-4">
        {steps.map((step) => (
          <Section key={step} step={step} caseId={item.id}>
            <StepContent step={step} item={item} fields={fields} />
          </Section>
        ))}
      </div>

      <section aria-labelledby="verwijderen-titel" className="mt-12 border-t border-border pt-10">
        <h2 id="verwijderen-titel" className="text-lg font-semibold tracking-tight">
          Verwijderen
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">Verwijdert deze case en alle resultaten.</p>
        <DeleteCase caseId={item.id} title={item.title} />
      </section>
    </div>
  );
}

function Completeness({ filled, total, nextLabel, href }: { filled: number; total: number; nextLabel: string; href: string }) {
  const percent = Math.round((filled / total) * 100);
  return (
    <div className="mt-8 flex flex-col gap-4 rounded-md bg-surface p-5 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          Je case is {filled} van {total} compleet
        </p>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Hoe compleet je case is"
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-border"
        >
          <div className="h-full rounded-full bg-foreground transition-[width]" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Een complete case overtuigt beter. Volgende: {nextLabel.toLowerCase()}.</p>
      </div>
      <Link href={href} className={buttonStyles("primary", "shrink-0")}>
        Ga verder
        <ArrowRightIcon />
      </Link>
    </div>
  );
}

function Section({ step, caseId, children }: { step: CaseStep; caseId: string; children: React.ReactNode }) {
  const titleId = `sectie-${step}`;
  return (
    <section aria-labelledby={titleId} className="rounded-md border border-border p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-lg font-semibold tracking-tight">
          {stepLabels[step]}
        </h2>
        <Link href={caseStepRoute(caseId, step)} className={buttonStyles("secondary", "h-9 px-3!")}>
          Bewerken<span className="sr-only"> {stepLabels[step].toLowerCase()}</span>
        </Link>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Empty() {
  return <span className="text-muted-foreground">Nog niet ingevuld</span>;
}

function StepContent({ step, item, fields }: { step: CaseStep; item: CaseDetail; fields: EnabledFields }) {
  if (step === "beelden") {
    return item.images.length > 0 ? (
      <BeforeAfter images={item.images} />
    ) : (
      <p className="text-sm text-muted-foreground">Nog geen screenshots. Een vóór en ná zegt meer dan duizend woorden.</p>
    );
  }

  if (step === "resultaten") {
    return item.results.length > 0 ? (
      <ResultList results={item.results} />
    ) : (
      <p className="text-sm text-muted-foreground">
        Nog geen resultaten. Cijfers maken je case overtuigend: conversie, aanvragen, omzet of laadtijd.
      </p>
    );
  }

  const rows: { key: CaseFieldKey | "client" | "website"; label: string; value: React.ReactNode; long?: boolean }[] =
    step === "basis"
      ? [
          { key: "client", label: "Klant", value: item.clientName },
          { key: "website", label: "Website", value: item.websiteUrl },
          { key: "sector", label: "Sector", value: item.sector },
          { key: "projectType", label: "Type project", value: item.projectType && projectTypeLabels[item.projectType] },
        ]
      : [
          { key: "problem", label: "Probleem", value: item.problem, long: true },
          { key: "approach", label: "Aanpak", value: item.approach, long: true },
          { key: "role", label: "Jouw rol", value: item.role, long: true },
          { key: "duration", label: "Looptijd", value: item.duration },
        ];

  const visible = rows.filter((row) => row.key === "client" || row.key === "website" || fields[row.key]);

  return (
    <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[10rem_1fr]">
      {visible.map((row) => (
        <div key={row.key} className="contents">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className={row.long ? "whitespace-pre-line leading-relaxed" : undefined}>
            {row.value ? row.value : <Empty />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CaseSkeleton() {
  return (
    <div aria-busy="true" aria-label="Case laden" className="mt-6 max-w-3xl">
      <div className="h-5 w-40 animate-pulse rounded-md bg-muted" />
      <div className="mt-3 h-9 w-80 max-w-full animate-pulse rounded-md bg-muted" />
      <div className="mt-8 h-24 animate-pulse rounded-md bg-muted" />
      <div className="mt-4 h-48 animate-pulse rounded-md bg-muted" />
    </div>
  );
}
