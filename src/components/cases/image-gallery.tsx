import { deleteCaseImage } from "@/server/actions/cases";
import type { CaseImage } from "@/server/data/cases";
import { SubmitButton } from "@/components/ui/submit-button";
import { TrashIcon } from "@/components/ui/icons";

/** Miniaturen van screenshots, optioneel met verwijderknop. */
export function ImageGallery({ images, editable = false }: { images: CaseImage[]; editable?: boolean }) {
  if (images.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-3">
      {images.map((image, index) => (
        <li key={image.id} className="group relative overflow-hidden rounded-md border border-border bg-surface">
          <a href={image.url} target="_blank" rel="noopener noreferrer" className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {/* eslint-disable-next-line @next/next/no-img-element -- al geoptimaliseerde WebP via de CDN */}
            <img
              src={image.url}
              alt={`Screenshot ${image.kind === "before" ? "vóór" : "ná"} ${index + 1}`}
              width={image.width}
              height={image.height}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover object-top"
            />
            <span className="sr-only">(opent volledige afbeelding in nieuw tabblad)</span>
          </a>
          {editable && (
            <form action={deleteCaseImage} className="absolute right-1.5 top-1.5">
              <input type="hidden" name="imageId" value={image.id} />
              <SubmitButton
                variant="secondary"
                className="size-9! px-0! shadow-sm"
                aria-label={`Screenshot ${index + 1} verwijderen`}
                title="Verwijderen"
              >
                <TrashIcon />
              </SubmitButton>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
