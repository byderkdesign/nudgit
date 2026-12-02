import { SUPABASE_URL } from "@/lib/supabase/env";

export const CASE_IMAGES_BUCKET = "case-images";
export const MAX_IMAGES_PER_CASE = 20;

/** Publieke CDN-URL van een afbeelding in de bucket. */
export function caseImageUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${CASE_IMAGES_BUCKET}/${path}`;
}

/** Pad waar een gebruiker mag schrijven: {user_id}/{case_id}/{uuid}.webp */
export function caseImagePath(userId: string, caseId: string, fileId: string) {
  return `${userId}/${caseId}/${fileId}.webp`;
}

export function isValidCaseImagePath(path: string, userId: string, caseId: string) {
  const prefix = `${userId}/${caseId}/`;
  return path.startsWith(prefix) && /^[0-9a-f-]{36}\.webp$/.test(path.slice(prefix.length));
}
