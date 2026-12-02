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

const dateFormat = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" });

async function Dashboard() {
  // "Bijgewerkt 2 uur geleden" en de datum hangen af van het moment van opvragen.
  await connection();
  const [profile, cases] = await Promise.all([getMyProfile(), getMyCases()]);
  const firstName = profile.fullName?.split(" ")[0];
  const hasCases = cases.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="kicker text-muted-foreground">{dateFormat.format(new Date())}</p>
          <h1 className="mt-2 font-display text-5xl leading-none tracking-tight sm:text-6xl">
            {firstName ? `Hoi ${firstName}.` : "Welkom."}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            {hasCases ? "Dit is je bewijs. Hoe completer je cases, hoe harder ze voor je verkopen." : "Laten we je eerste bewijs vastleggen."}
          </p>
        </div>
        {hasCases && (
          <Link href={routes.newCase} className={buttonStyles("primary")}>
            <PlusIcon />
            Nieuwe case
          </Link>
        )}
      </div>

      <div className="mt-10">
        {hasCases ? (
          <>
            <Stats cases={cases} />
            <section aria-labelledby="cases-titel" className="mt-14">
              <h2 id="cases-titel" className="kicker text-muted-foreground">
                Je cases
              </h2>
              <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
  const withoutResult = cases.filter((item) => item.resultCount === 0).length;
  const best = pickHeadline(cases.flatMap((item) => (item.headline ? [{ ...item.headline, caseTitle: item.title }] : [])));
  const bestChange = best ? computeChange(best) : null;
  const hasBest = best && bestChange?.tone === "positive";

  return (
    <dl className="grid border-y border-foreground sm:grid-cols-[1fr_1fr_2fr]">
      <Stat label="Cases" value={String(cases.length)} />
      <Stat
        label="Resultaten"
        value={String(resultCount)}
        note={withoutResult > 0 ? `${withoutResult} ${withoutResult === 1 ? "case wacht" : "cases wachten"} nog op cijfers` : "Elke case heeft bewijs"}
      />
      <Stat
        label="Je sterkste bewijs"
        value={hasBest ? bestChange.headline : "–"}
        valueClassName={hasBest ? "text-success" : undefined}
        note={hasBest ? `${best.label.toLowerCase()} · ${best.caseTitle}` : "Voeg resultaten toe om dit te zien"}
      />
    </dl>
  );
}

function Stat({ label, value, note, valueClassName }: { label: string; value: string; note?: string; valueClassName?: string }) {
  return (
    <div className="border-border px-0 py-5 not-first:border-t sm:px-6 sm:not-first:border-t-0 sm:not-first:border-l sm:first:pl-0">
      <dt className="kicker text-muted-foreground">{label}</dt>
      <dd className={`mt-2 font-display text-5xl leading-none tabular-nums tracking-tight ${valueClassName ?? ""}`}>{value}</dd>
      {note && <dd className="mt-2 truncate text-sm text-muted-foreground">{note}</dd>}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Overzicht laden">
      <div className="h-4 w-40 animate-pulse rounded-md bg-muted" />
      <div className="mt-3 h-14 w-64 animate-pulse rounded-md bg-muted" />
      <div className="mt-10 h-32 animate-pulse rounded-md bg-muted" />
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-72 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    </div>
  );
}
