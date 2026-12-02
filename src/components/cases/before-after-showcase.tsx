import type { CaseImage } from "@/server/data/cases";

/**
 * Leesweergave van vóór en ná: groot, met de eerste screenshot van elk soort
 * als hoofdbeeld en eventuele extra screenshots als kleinere rij eronder.
 */
export function BeforeAfterShowcase({ images }: { images: CaseImage[] }) {
  const groups = (["before", "after"] as const)
    .map((kind) => ({ kind, items: images.filter((image) => image.kind === kind) }))
    .filter((group) => group.items.length > 0);
  if (groups.length === 0) return null;

  return (
    <div className={groups.length === 2 ? "grid gap-6 sm:grid-cols-2 sm:gap-4" : "grid gap-6"}>
      {groups.map(({ kind, items }) => {
        const label = kind === "before" ? "Vóór" : "Ná";
        const [lead, ...rest] = items;
        return (
          <figure key={kind} className="flex flex-col gap-3">
            <figcaption className={kind === "after" ? "kicker text-accent" : "kicker text-muted-foreground"}>
              {label}
            </figcaption>
            <Shot image={lead} alt={`Screenshot ${label.toLowerCase()}`} eager />
            {rest.length > 0 && (
              <ul className="grid grid-cols-3 gap-2">
                {rest.map((image, index) => (
                  <li key={image.id}>
                    <Shot image={image} alt={`Screenshot ${label.toLowerCase()} ${index + 2}`} small />
                  </li>
                ))}
              </ul>
            )}
          </figure>
        );
      })}
    </div>
  );
}

function Shot({ image, alt, eager = false, small = false }: { image: CaseImage; alt: string; eager?: boolean; small?: boolean }) {
  return (
    <a
      href={image.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block overflow-hidden rounded-md border border-border bg-surface shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- al geoptimaliseerde WebP via de CDN */}
      <img
        src={image.url}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={small ? "aspect-[4/3] w-full object-cover object-top" : "aspect-[4/5] w-full object-cover object-top"}
      />
      <span className="sr-only">(opent volledige afbeelding in nieuw tabblad)</span>
    </a>
  );
}
