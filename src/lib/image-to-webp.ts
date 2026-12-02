/**
 * Zet een gekozen afbeelding in de browser om naar WebP, max. 2000 px breed
 * (nooit vergroten), doel rond 300 KB. Zie instructions.md, "Uploads".
 * Browsers zonder WebP-encoder (oudere Safari) gebruiken een WASM-encoder,
 * die pas geladen wordt als het nodig is.
 */

export const MAX_WIDTH = 2000;
/** Moet onder de limiet van de bucket blijven (1,5 MB). */
const MAX_BYTES = 1_400_000;
const TARGET_BYTES = 350_000;
/** Ruwe bestanden boven deze grootte weigeren we meteen. */
export const MAX_INPUT_BYTES = 30 * 1024 * 1024;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

export type WebpResult = { blob: Blob; width: number; height: number };

export class ImageError extends Error {}

export async function imageToWebp(file: File): Promise<WebpResult> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new ImageError("Dit bestandstype wordt niet ondersteund. Gebruik JPG, PNG, WebP of AVIF.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageError("Dit bestand is groter dan 30 MB. Kies een kleinere afbeelding.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageError("Deze afbeelding kon niet worden gelezen. Is het bestand beschadigd?");
  }

  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new ImageError("Je browser kan deze afbeelding niet verwerken.");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.82, 0.72, 0.6, 0.5]) {
    const blob = await encode(canvas, context, quality);
    if (blob.size <= TARGET_BYTES || (quality <= 0.6 && blob.size <= MAX_BYTES)) {
      return { blob, width, height };
    }
  }
  throw new ImageError("Deze afbeelding blijft te groot. Probeer een kleiner of minder lang screenshot.");
}

async function encode(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, quality: number) {
  const native = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  // Sommige browsers geven stilletjes een PNG terug als ze geen WebP kunnen maken.
  if (native && native.type === "image/webp") return native;

  const { default: encodeWebp } = await import("@jsquash/webp/encode");
  const data = context.getImageData(0, 0, canvas.width, canvas.height);
  const buffer = await encodeWebp(data, { quality: Math.round(quality * 100) });
  return new Blob([buffer], { type: "image/webp" });
}
