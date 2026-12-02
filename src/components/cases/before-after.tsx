import { MAX_IMAGES_PER_CASE } from "@/lib/case-images";
import type { CaseImage } from "@/server/data/cases";
import { ImageGallery } from "./image-gallery";
import { ImageUploader } from "./image-uploader";

/** Vóór en ná naast elkaar (op mobiel onder elkaar). */
export function BeforeAfter({
  images,
  caseId,
  userId,
}: {
  images: CaseImage[];
  /** Zonder caseId/userId alleen tonen, niet bewerken. */
  caseId?: string;
  userId?: string;
}) {
  const editable = Boolean(caseId && userId);
  const remaining = MAX_IMAGES_PER_CASE - images.length;
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {(["before", "after"] as const).map((kind) => {
        const own = images.filter((image) => image.kind === kind);
        return (
          <section key={kind} aria-label={kind === "before" ? "Vóór" : "Ná"} className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">{kind === "before" ? "Vóór" : "Ná"}</h3>
            <ImageGallery images={own} editable={editable} />
            {editable && caseId && userId ? (
              <ImageUploader caseId={caseId} userId={userId} kind={kind} remaining={remaining} />
            ) : (
              own.length === 0 && <p className="text-sm text-muted-foreground">Nog geen screenshots.</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
