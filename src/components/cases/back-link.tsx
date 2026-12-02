import Link from "next/link";
import { routes } from "@/lib/routes";
import { ArrowLeftIcon } from "@/components/ui/icons";

export function BackLink() {
  return (
    <Link
      href={routes.app}
      className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowLeftIcon />
      Overzicht
    </Link>
  );
}
