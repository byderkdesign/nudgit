import Link from "next/link";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";

const steps = [
  { title: "Het project", text: "Naam, klant en sector. Meer hoeft niet om te beginnen." },
  { title: "Verhaal en beelden", text: "Wat was er mis, wat deed jij, en hoe zag het eruit vóór en ná." },
  { title: "De cijfers", text: "Conversie, aanvragen, omzet of laadtijd. Zwart op wit." },
];

export function CasesEmptyState() {
  return (
    <section aria-labelledby="leeg-titel" className="border-y border-foreground py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="kicker text-accent">Nog geen bewijs</p>
          <h2 id="leeg-titel" className="mt-3 font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl">
            Mooi werk verdient <em className="italic">bewijs</em>.
          </h2>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Klanten vragen niet wat je ontwierp, maar wat het opleverde. Leg per project vast wat er beter werd en laat de
            cijfers voor je verkopen.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href={routes.newCase} className={buttonStyles("primary", "h-12 px-5 text-base")}>
              Begin met je eerste case
              <ArrowRightIcon />
            </Link>
            <span className="text-sm text-muted-foreground">Een paar minuten. Je kunt altijd later verder.</span>
          </div>
        </div>

        <ol className="grid gap-6">
          {steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[3rem_1fr] gap-2 border-t border-border pt-4">
              <span aria-hidden="true" className="font-display text-3xl leading-none text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-medium">{step.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
