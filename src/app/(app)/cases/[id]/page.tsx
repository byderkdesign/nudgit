import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { addResult, updateCase } from "@/server/actions/cases";
import { getMyCase } from "@/server/data/cases";
import { formatRelativeTime } from "@/lib/relative-time";
import { BackLink } from "@/components/cases/back-link";
import { CaseForm } from "@/components/cases/case-form";
import { DeleteCase } from "@/components/cases/delete-case";
import { ResultForm } from "@/components/cases/result-form";
import { ResultList } from "@/components/cases/result-list";
import { Badge } from "@/components/ui/badge";
import { ExternalIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Case – Nudgit" };

export default function CasePage({ params }: PageProps<"/cases/[id]">) {
  return (
    <>
      <BackLink />
      <Suspense fallback={<CaseSkeleton />}>
        <CaseDetail params={params} />
      </Suspense>
    </>
  );
}

async function CaseDetail({ params }: Pick<PageProps<"/cases/[id]">, "params">) {
  await connection();
  const { id } = await params;
  const item = await getMyCase(id);
  if (!item) notFound();

  const hasResults = item.results.length > 0;
  const host = item.websiteUrl ? new URL(item.websiteUrl).host.replace(/^www\./, "") : null;

  return (
    <>
      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <Badge>{item.status === "published" ? "Live" : "Concept"}</Badge>
          {item.clientName && <span>{item.clientName}</span>}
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
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{item.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Bijgewerkt {formatRelativeTime(item.updatedAt)}</p>
      </header>

      <section aria-labelledby="resultaten-titel" className="mt-10">
        <h2 id="resultaten-titel" className="text-lg font-semibold tracking-tight">
          Resultaten
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {hasResults
            ? "Je sterkste resultaat zie je terug in je overzicht."
            : "Wat veranderde er door je ontwerp? Vergelijk een cijfer van vóór en ná de livegang."}
        </p>
        {hasResults && (
          <div className="mt-5">
            <ResultList results={item.results} />
          </div>
        )}
        <div className="mt-6 rounded-md border border-border p-5 sm:p-6">
          <h3 className="mb-5 font-medium">{hasResults ? "Nog een resultaat toevoegen" : "Je eerste resultaat"}</h3>
          <ResultForm action={addResult.bind(null, item.id)} isFirst={!hasResults} />
        </div>
      </section>

      <section aria-labelledby="gegevens-titel" className="mt-12 border-t border-border pt-10">
        <h2 id="gegevens-titel" className="mb-5 text-lg font-semibold tracking-tight">
          Gegevens
        </h2>
        <CaseForm
          key={item.updatedAt}
          action={updateCase.bind(null, item.id)}
          mode="edit"
          defaults={{
            title: item.title,
            clientName: item.clientName ?? "",
            websiteUrl: item.websiteUrl ?? "",
          }}
        />
      </section>

      <section aria-labelledby="verwijderen-titel" className="mt-12 border-t border-border pt-10">
        <h2 id="verwijderen-titel" className="text-lg font-semibold tracking-tight">
          Verwijderen
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">Verwijdert deze case en alle resultaten.</p>
        <DeleteCase caseId={item.id} title={item.title} />
      </section>
    </>
  );
}

function CaseSkeleton() {
  return (
    <div aria-busy="true" aria-label="Case laden" className="mt-6">
      <div className="h-5 w-40 animate-pulse rounded-md bg-muted" />
      <div className="mt-3 h-9 w-80 max-w-full animate-pulse rounded-md bg-muted" />
      <div className="mt-10 h-72 animate-pulse rounded-md bg-muted" />
    </div>
  );
}
