"use client";

import { useId, useRef, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import { CASE_IMAGES_BUCKET, caseImagePath } from "@/lib/case-images";
import { ACCEPTED_TYPES, ImageError, imageToWebp } from "@/lib/image-to-webp";
import { registerCaseImage } from "@/server/actions/cases";
import { PlusIcon } from "@/components/ui/icons";

type Upload = {
  id: string;
  name: string;
  step: "convert" | "upload" | "save" | "error";
  message?: string;
};

const stepProgress = { convert: 25, upload: 60, save: 90, error: 100 } as const;
const stepLabel = { convert: "Verkleinen…", upload: "Uploaden…", save: "Opslaan…", error: "" } as const;

/**
 * Sleep of kies afbeeldingen. Ze worden in de browser omgezet naar WebP
 * (max. 2000 px), daarna geüpload naar je eigen map en aan de case gekoppeld.
 */
export function ImageUploader({
  caseId,
  userId,
  kind,
  remaining,
}: {
  caseId: string;
  userId: string;
  kind: "before" | "after";
  remaining: number;
}) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const label = kind === "before" ? "vóór" : "ná";

  const update = (id: string, patch: Partial<Upload>) =>
    setUploads((current) => current.map((u) => (u.id === id ? { ...u, ...patch } : u)));

  async function handle(file: File) {
    const id = crypto.randomUUID();
    setUploads((current) => [...current, { id, name: file.name, step: "convert" }]);
    try {
      const { blob, width, height } = await imageToWebp(file);
      update(id, { step: "upload" });
      const path = caseImagePath(userId, caseId, id);
      const { error } = await createClient()
        .storage.from(CASE_IMAGES_BUCKET)
        .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
      if (error) throw new ImageError("Uploaden lukte niet. Controleer je verbinding en probeer het opnieuw.");
      update(id, { step: "save" });
      const result = await registerCaseImage(caseId, { kind, path, width, height });
      if (!result.ok) throw new ImageError(result.message);
      // Klaar: de afbeelding staat nu in de lijst erboven.
      startTransition(() => setUploads((current) => current.filter((u) => u.id !== id)));
    } catch (error) {
      update(id, {
        step: "error",
        message: error instanceof ImageError ? error.message : "Er ging iets mis met deze afbeelding.",
      });
    }
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const files = Array.from(list);
    const allowed = files.slice(0, Math.max(0, remaining));
    allowed.forEach((file) => void handle(file));
    if (files.length > allowed.length) {
      setUploads((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          name: `${files.length - allowed.length} bestand(en)`,
          step: "error",
          message: "Niet toegevoegd: je zit aan het maximum van 20 afbeeldingen per case.",
        },
      ]);
    }
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed px-4 py-6 text-center text-sm transition",
          "has-focus-visible:ring-2 has-focus-visible:ring-ring",
          dragging ? "border-foreground bg-surface" : "border-border-strong/60 hover:border-foreground hover:bg-surface",
          remaining <= 0 && "pointer-events-none opacity-50",
        )}
      >
        <span className="flex items-center gap-1.5 font-medium">
          <PlusIcon />
          Screenshot {label} toevoegen
        </span>
        <span className="text-muted-foreground">Sleep hierheen of klik om te kiezen. JPG, PNG of WebP.</span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          multiple
          disabled={remaining <= 0}
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {uploads.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2" aria-live="polite">
          {uploads.map((upload) => (
            <li key={upload.id} className="rounded-md border border-border px-3 py-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate">{upload.name}</span>
                {upload.step === "error" ? (
                  <button
                    type="button"
                    onClick={() => setUploads((current) => current.filter((u) => u.id !== upload.id))}
                    className="shrink-0 rounded-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Sluiten
                  </button>
                ) : (
                  <span className="shrink-0 text-muted-foreground">{stepLabel[upload.step]}</span>
                )}
              </div>
              {upload.step === "error" ? (
                <p role="alert" className="mt-1 text-danger">
                  {upload.message}
                </p>
              ) : (
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-foreground transition-[width] duration-500"
                    style={{ width: `${stepProgress[upload.step]}%` }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
