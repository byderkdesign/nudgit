import Link from "next/link";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/components/ui/button";
import { ChartIcon, PlusIcon } from "@/components/ui/icons";

const steps = [
  { title: "Voeg een project toe", text: "Naam, klant en website. Meer is niet nodig om te beginnen." },
  { title: "Leg je resultaten vast", text: "Vóór en ná je ontwerp: conversie, omzet, aanvragen of laadtijd." },
  { title: "Laat het bewijs zien", text: "Straks deel je je cases als portfolio dat voor zich spreekt." },
];

export function CasesEmptyState() {
  return (
    <section
      aria-labelledby="leeg-titel"
      className="rounded-md border border-dashed border-border-strong/60 bg-surface px-6 py-12 sm:px-12 sm:py-16"
    >
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-background text-foreground ring-1 ring-border">
          <ChartIcon className="size-5" />
        </span>
        <h2 id="leeg-titel" className="mt-5 text-xl font-semibold tracking-tight">
          Laat zien wat je design oplevert
        </h2>
        <p className="mt-2 text-muted-foreground">
          Een mooi ontwerp overtuigt. Een ontwerp dat aantoonbaar meer omzet oplevert, verkoopt zichzelf.
        </p>
        <Link href={routes.newCase} className={buttonStyles("primary", "mt-6")}>
          <PlusIcon />
          Maak je eerste case
        </Link>
        <p className="mt-3 text-xs text-muted-foreground">Kost je ongeveer 2 minuten.</p>
      </div>

      <ol className="mx-auto mt-12 grid max-w-3xl gap-6 text-left sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-3 sm:flex-col sm:gap-2">
            <span
              aria-hidden="true"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-background text-sm font-semibold ring-1 ring-border"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="text-sm font-semibold">{step.title}</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
