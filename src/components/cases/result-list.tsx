import { formatValue } from "@/lib/results";
import { deleteResult } from "@/server/actions/cases";
import type { CaseResult } from "@/server/data/cases";
import { SubmitButton } from "@/components/ui/submit-button";
import { TrashIcon } from "@/components/ui/icons";
import { ResultChange } from "./result-change";

export function ResultList({ results }: { results: CaseResult[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {results.map((result) => (
        <li key={result.id} className="relative rounded-md border border-border bg-background p-5">
          <p className="pr-10 text-sm font-medium">{result.label}</p>
          <ResultChange result={result} size="lg" className="mt-2" />
          <p className="mt-1 text-sm tabular-nums text-muted-foreground">
            {formatValue(result.beforeValue, result.unit)} → {formatValue(result.afterValue, result.unit)}
            {result.period && <span className="tabular-nums"> · {result.period}</span>}
          </p>
          <form action={deleteResult} className="absolute right-1.5 top-1.5">
            <input type="hidden" name="resultId" value={result.id} />
            <SubmitButton
              variant="ghost"
              className="w-11 px-0! text-muted-foreground hover:text-danger"
              aria-label={`Resultaat “${result.label}” verwijderen`}
              title="Verwijderen"
            >
              <TrashIcon />
            </SubmitButton>
          </form>
        </li>
      ))}
    </ul>
  );
}
