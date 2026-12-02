import Link from "next/link";
import { caseRoute } from "@/lib/routes";
import { formatValue } from "@/lib/results";
import { formatRelativeTime } from "@/lib/relative-time";
import type { CaseSummary } from "@/server/data/cases";
import { Badge } from "@/components/ui/badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ResultChange } from "./result-change";

export function CaseCard({ item }: { item: CaseSummary }) {
  const { headline } = item;
  return (
    <li className="group relative flex flex-col rounded-md border border-border bg-background p-5 transition hover:border-border-strong focus-within:ring-2 focus-within:ring-ring">
      <p className="truncate text-sm text-muted-foreground">{item.clientName ?? "Geen klant opgegeven"}</p>
      <h3 className="mt-0.5 line-clamp-2 font-semibold leading-snug">
        {/* De hele kaart is klikbaar via ::after, zonder geneste links. */}
        <Link
          href={caseRoute(item.id)}
          className="after:absolute after:inset-0 after:rounded-md focus-visible:outline-none"
        >
          {item.title}
        </Link>
      </h3>

      <div className="mt-5 flex-1">
        {headline ? (
          <>
            <ResultChange result={headline} />
            <p className="mt-0.5 text-sm text-muted-foreground">
              {headline.label}{" "}
              <span className="whitespace-nowrap tabular-nums">
                ({formatValue(headline.beforeValue, headline.unit)} → {formatValue(headline.afterValue, headline.unit)})
              </span>
            </p>
          </>
        ) : (
          <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            Voeg je eerste resultaat toe
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
        <Badge>{item.status === "published" ? "Live" : "Concept"}</Badge>
        <span>
          {item.resultCount === 1 ? "1 resultaat" : `${item.resultCount} resultaten`} · {formatRelativeTime(item.updatedAt)}
        </span>
      </div>
    </li>
  );
}
