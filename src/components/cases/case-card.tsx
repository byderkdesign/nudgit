import Link from "next/link";
import { caseRoute } from "@/lib/routes";
import { formatValue } from "@/lib/results";
import { formatRelativeTime } from "@/lib/relative-time";
import type { CaseSummary } from "@/server/data/cases";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ResultChange } from "./result-change";
import { caseKicker } from "./case-meta";

export function CaseCard({ item }: { item: CaseSummary }) {
  const { headline, cover } = item;
  const kicker = caseKicker(item);
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-md border border-border bg-surface transition hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_12px_30px_-18px_rgb(0_0_0/0.35)] focus-within:ring-2 focus-within:ring-ring motion-reduce:hover:translate-y-0">
      {cover && (
        <div className="aspect-[16/10] overflow-hidden border-b border-border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- al geoptimaliseerde WebP via de CDN */}
          <img
            src={cover.url}
            alt=""
            width={cover.width}
            height={cover.height}
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-top transition duration-500 group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <p className="kicker truncate text-muted-foreground">{kicker || "Case"}</p>
        <h3 className="mt-2 font-display text-2xl leading-tight">
          {/* De hele kaart is klikbaar via ::after, zonder geneste links. */}
          <Link href={caseRoute(item.id)} className="after:absolute after:inset-0 focus-visible:outline-none">
            {item.title}
          </Link>
        </h3>
        {item.clientName && <p className="mt-1 text-sm text-muted-foreground">voor {item.clientName}</p>}

        <div className="mt-6 flex-1">
          {headline ? (
            <>
              <ResultChange result={headline} size="lg" />
              <p className="mt-2 text-sm">
                {headline.label.toLowerCase()}
                <span className="ml-2 font-mono text-xs text-muted-foreground tabular-nums">
                  {formatValue(headline.beforeValue, headline.unit)} → {formatValue(headline.afterValue, headline.unit)}
                </span>
              </p>
            </>
          ) : (
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <span className="font-display text-4xl leading-none text-muted-foreground">?</span>
              <span className="ml-2">Wat leverde het op?</span>
              <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
            </p>
          )}
        </div>

        <p className="kicker mt-6 flex justify-between gap-3 border-t border-border pt-3 text-muted-foreground">
          <span>{item.status === "published" ? "Live" : "Concept"}</span>
          <span>
            {item.resultCount === 1 ? "1 resultaat" : `${item.resultCount} resultaten`} · {formatRelativeTime(item.updatedAt)}
          </span>
        </p>
      </div>
    </li>
  );
}
