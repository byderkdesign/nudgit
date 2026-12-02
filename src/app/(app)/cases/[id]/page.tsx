import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { caseStepRoute } from "@/lib/routes";
import { formatRelativeTime } from "@/lib/relative-time";
import { formatValue, pickHeadline } from "@/lib/results";
import { caseFieldKeys, caseFields, type CaseFieldKey, type CaseStep } from "@/lib/case-fields";
import { getMyCase, type CaseDetail } from "@/server/data/cases";
import { getMyProfile } from "@/server/data/profiles";
import { BackLink } from "@/components/cases/back-link";
import { BeforeAfterShowcase } from "@/components/cases/before-after-showcase";
import { caseKicker } from "@/components/cases/case-meta";
import { DeleteCase } from "@/components/cases/delete-case";
import { ResultChange } from "@/components/cases/result-change";
import { ResultList } from "@/components/cases/result-list";
import { buttonStyles } from "@/components/ui/button";
import { ArrowRightIcon, ExternalIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Case – Nudgit" };

export default function CasePage({ params }: PageProps<"/cases/[id]">) {
  return (
    <>
      <BackLink />
      <Suspense fallback={<CaseSkeleton />}>
        <CaseStudy params={params} />
      </Suspense>
    </>
  );
}

function isFilled(item: CaseDetail, key: CaseFieldKey) {
  if (key === "results") return item.results.length > 0;
  if (key === "screenshots") return item.images.length > 0;
  return Boolean(item[key]);
}

async function CaseStudy({ params }: Pick<PageProps<"/cases/[id]">, "params">) {
  await connection();
  const { id } = await params;
  const [item, profile] = await Promise.all([getMyCase(id), getMyProfile()]);
  if (!item) notFound();

  const fields = profile.caseFields;
  const used = caseFieldKeys.filter((key) => fields[key]);
  const filled = used.filter((key) => isFilled(item, key));
  const firstOpen = used.find((key) => !isFilled(item, key));
  const host = item.websiteUrl ? new URL(item.websiteUrl).host.replace(/^www\./, "") : null;
  const headline = fields.results ? pickHeadline(item.results) : null;
  const kicker = caseKicker({
    sector: fields.sector ? item.sector : null,
    projectType: fields.projectType ? item.projectType : null,
    duration: fields.duration ? item.duration : null,
  });

  // Hoofdstukken van de casestudy, in leesvolgorde. Uitgezette velden vallen weg.
  const chapters: { key: CaseFieldKey; title: string; step: CaseStep; empty: string; body: React.ReactNode }[] = [
    {
      key: "problem",
      title: "Het probleem",
      step: "verhaal",
      empty: "Wat ging er mis vóór jouw ontwerp? Dat maakt het resultaat pas indrukwekkend.",
      body: item.problem && <Prose text={item.problem} />,
    },
    {
      key: "approach",
      title: "De aanpak",
      step: "verhaal",
      empty: "Wat heb je gedaan en waarom werkte het?",
      body: item.approach && <Prose text={item.approach} />,
    },
    {
      key: "role",
      title: "Mijn rol",
      step: "verhaal",
      empty: "Wat deed jij precies? Handig als je in een team werkte.",
      body: item.role && <Prose text={item.role} />,
    },
    {
      key: "screenshots",
      title: "Vóór en ná",
      step: "beelden",
      empty: "Een screenshot van vóór en ná zegt meer dan duizend woorden.",
      body: item.images.length > 0 && <BeforeAfterShowcase images={item.images} />,
    },
    {
      key: "results",
      title: "Het resultaat",
      step: "resultaten",
      empty: "Hier hoort je bewijs: een cijfer van vóór en ná de livegang.",
      body: item.results.length > 0 && <ResultList results={item.results} />,
    },
  ];
  const visibleChapters = chapters.filter((chapter) => fields[chapter.key]);

  return (
    <article className="mx-auto max-w-3xl">
      <header className="mt-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <p className="kicker text-muted-foreground">
            {item.status === "published" ? "Live" : "Concept"}
            {kicker && ` · ${kicker}`}
          </p>
          <Link href={caseStepRoute(item.id, "basis")} className={buttonStyles("secondary", "h-9 px-3!")}>
            Bewerken
          </Link>
        </div>
        <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-tight sm:text-7xl">{item.title}</h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-2 text-muted-foreground">
          {item.clientName && <span>voor {item.clientName}</span>}
          {item.clientName && host && <span aria-hidden="true">·</span>}
          {item.websiteUrl && host && (
            <a
              href={item.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-sm underline decoration-border-strong underline-offset-4 hover:text-foreground hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {host}
              <ExternalIcon className="size-3.5" />
              <span className="sr-only">(opent in nieuw tabblad)</span>
            </a>
          )}
        </p>
      </header>

      {headline && (
        <section aria-label="Belangrijkste resultaat" className="mt-10 border-y border-foreground py-8">
          <ResultChange result={headline} size="xl" />
          <p className="mt-3 text-xl">
            {headline.label.toLowerCase()}
            {headline.period && <span className="text-muted-foreground">, {headline.period}</span>}
          </p>
          <p className="mt-1 font-mono text-sm tabular-nums text-muted-foreground">
            {formatValue(headline.beforeValue, headline.unit)} → {formatValue(headline.afterValue, headline.unit)}
          </p>
        </section>
      )}

      {firstOpen && (
        <Completeness
          filled={filled.length}
          total={used.length}
          nextLabel={caseFields[firstOpen].label}
          href={caseStepRoute(item.id, caseFields[firstOpen].step)}
        />
      )}

      <div className="mt-6">
        {visibleChapters.map((chapter, index) => (
          <Chapter
            key={chapter.key}
            number={index + 1}
            title={chapter.title}
            editHref={caseStepRoute(item.id, chapter.step)}
            empty={chapter.empty}
          >
            {chapter.body}
          </Chapter>
        ))}
        <Chapter number={visibleChapters.length + 1} title="Wat de klant zegt">
          <div className="rounded-md border border-dashed border-border-strong/70 p-6">
            <p className="font-display text-2xl leading-snug text-muted-foreground">
              “Binnenkort stuur je je klant een link en vult die hier zelf een quote in.”
            </p>
            <p className="kicker mt-3 text-muted-foreground">Komt eraan</p>
          </div>
        </Chapter>
      </div>

      <footer className="mt-16 flex flex-col gap-4 border-t border-border pt-8 text-sm text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
        <p>Bijgewerkt {formatRelativeTime(item.updatedAt)}</p>
        <DeleteCase caseId={item.id} title={item.title} />
      </footer>
    </article>
  );
}

function Chapter({
  number,
  title,
  editHref,
  empty,
  children,
}: {
  number: number;
  title: string;
  editHref?: string;
  empty?: string;
  children: React.ReactNode;
}) {
  const id = `hoofdstuk-${number}`;
  return (
    <section aria-labelledby={id} className="grid gap-4 border-t border-border py-10 first:border-t-0 sm:grid-cols-[8rem_1fr]">
      <div>
        <p className="font-display text-4xl leading-none text-muted-foreground" aria-hidden="true">
          {String(number).padStart(2, "0")}
        </p>
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id={id} className="font-display text-3xl leading-tight tracking-tight">
            {title}
          </h2>
          {editHref && children && (
            <Link
              href={editHref}
              className="kicker shrink-0 rounded-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Bewerken<span className="sr-only"> {title.toLowerCase()}</span>
            </Link>
          )}
        </div>
        <div className="mt-4">
          {children ||
            (editHref && (
              <Link
                href={editHref}
                className="group flex items-center justify-between gap-4 rounded-md border border-dashed border-border-strong/70 px-5 py-4 text-muted-foreground transition hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{empty}</span>
                <ArrowRightIcon className="size-4 shrink-0 transition group-hover:translate-x-0.5" />
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}

function Prose({ text }: { text: string }) {
  return <p className="whitespace-pre-line text-lg leading-relaxed">{text}</p>;
}

function Completeness({ filled, total, nextLabel, href }: { filled: number; total: number; nextLabel: string; href: string }) {
  const percent = Math.round((filled / total) * 100);
  return (
    <div className="mt-8 flex flex-col gap-4 rounded-md bg-accent-muted p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          Je case is voor {percent}% af. Nog even en hij verkoopt voor je.
        </p>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Hoe compleet je case is"
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-background/70"
        >
          <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {filled} van {total} onderdelen ingevuld. Volgende: {nextLabel.toLowerCase()}.
        </p>
      </div>
      <Link href={href} className={buttonStyles("primary", "shrink-0")}>
        Ga verder
        <ArrowRightIcon />
      </Link>
    </div>
  );
}

function CaseSkeleton() {
  return (
    <div aria-busy="true" aria-label="Case laden" className="mx-auto mt-8 max-w-3xl">
      <div className="h-4 w-48 animate-pulse rounded-md bg-muted" />
      <div className="mt-4 h-16 w-full animate-pulse rounded-md bg-muted" />
      <div className="mt-10 h-40 animate-pulse rounded-md bg-muted" />
    </div>
  );
}
