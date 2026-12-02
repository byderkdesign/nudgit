import Link from "next/link";
import { routes } from "@/lib/routes";

export function Logo({ href = routes.app }: { href?: string }) {
  return (
    <Link
      href={href}
      className="rounded-sm font-display text-2xl leading-none tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      Nudgit<span className="text-accent">.</span>
    </Link>
  );
}
