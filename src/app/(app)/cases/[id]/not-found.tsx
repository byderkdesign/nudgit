import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export default function CaseNotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="font-display text-4xl leading-none tracking-tight">Deze case bestaat niet (meer)</h1>
      <p className="mt-2 text-muted-foreground">Misschien is hij verwijderd, of klopt de link niet.</p>
      <Link href={routes.app} className={buttonStyles("primary", "mt-6")}>
        Naar je overzicht
      </Link>
    </div>
  );
}
