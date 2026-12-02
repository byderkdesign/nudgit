import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { routes } from "@/lib/routes";
import { computeChange, pickHeadline } from "@/lib/results";
import { getMyProfile } from "@/server/data/profiles";
import { getMyCases, type CaseSummary } from "@/server/data/cases";
import { buttonStyles } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";
import { CaseCard } from "@/components/cases/case-card";
import { CasesEmptyState } from "@/components/cases/cases-empty-state";

export const metadata: Metadata = { title: "Overzicht – Nudgit" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  // "Bijgewerkt 2 uur geleden" hangt af van het moment van opvragen.
  await connection();
  const [profile, cases] = await Promise.all([getMyProfile(), getMyCases()]);
  const firstName = profile.fullName?.split(" ")[0];
  const hasCases = cases.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{firstName ? `Hoi ${firstName}` : "Welkom"}</h1>
          <p className="mt-1 text-muted-foreground">
            {hasCases ? "Je cases en wat ze hebben opgeleverd." : "Fijn dat je er bent. Laten we je eerste case maken."}
          </p>
        </div>
        {hasCases && (
          <Link href={routes.newCase} className={buttonStyles("primary")}>
            <PlusIcon />
            Nieuwe case
          </Link>
        )}
      </div>

      <div className="mt-8">
        {hasCases ? (
          <>
            <Stats cases={cases} />
            <section aria-labelledby="cases-titel" className="mt-10">
              <h2 id="cases-titel" className="text-sm font-medium text-muted-foreground">
                Je cases
              </h2>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cases.map((item) => (
                  <CaseCard key={item.id} item={item} />
                ))}
              </ul>
            </section>
          </>
        ) : (
          <CasesEmptyState />
        )}
      </div>
    </>
  );
}

function Stats({ cases }: { cases: CaseSummary[] }) {
  const resultCount = cases.reduce((sum, item) => sum + item.resultCount, 0);
  const withoutResult = cases.filter((item) => item.resultCount === 0);
  const best = pickHeadline(cases.flatMap((item) => (item.headline ? [{ ...item.headline, caseTitle: item.title }] : [])));
  const bestChange = best ? computeChange(best) : null;

  return (
    <dl className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3">
      <Stat label="Cases" value={String(cases.length)} />
      <Stat
        label="Vastgelegde resultaten"
        value={String(resultCount)}
        note={
          withoutResult.length > 0
            ? `${withoutResult.length} ${withoutResult.length === 1 ? "case heeft" : "cases hebben"} nog geen resultaat`
            : "Elke case heeft bewijs"
        }
      />
      <Stat
        label="Sterkste resultaat"
        value={best && bestChange?.tone === "positive" ? bestChange.headline : "–"}
        valueClassName={best && bestChange?.tone === "positive" ? "text-success" : undefined}
        note={best && bestChange?.tone === "positive" ? `${best.label} · ${best.caseTitle}` : "Voeg resultaten toe om dit te zien"}
      />
    </dl>
  );
}

function Stat({
  label,
  value,
  note,
  valueClassName,
}: {
  label: string;
  value: string;
  note?: string;
  valueClassName?: string;
}) {
  return (
    <div className="bg-background px-5 py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={`mt-1 text-2xl font-semibold tabular-nums tracking-tight ${valueClassName ?? ""}`}>{value}</dd>
      {note && <dd className="mt-0.5 truncate text-xs text-muted-foreground">{note}</dd>}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Overzicht laden">
      <div className="h-9 w-48 animate-pulse rounded-md bg-muted" />
      <div className="mt-2 h-5 w-72 animate-pulse rounded-md bg-muted" />
      <div className="mt-8 h-24 animate-pulse rounded-md bg-muted" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-52 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    </div>
  );
}
