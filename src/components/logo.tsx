import Link from "next/link";
import { routes } from "@/lib/routes";

export function Logo({ href = routes.home }: { href?: string }) {
  return (
    <Link
      href={href}
      className="text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
    >
      Nudgit
    </Link>
  );
}
