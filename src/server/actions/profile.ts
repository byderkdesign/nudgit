"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { type FormState, toFieldErrors } from "@/lib/form-state";
import { profileSchema } from "@/lib/validation/auth";
import { requireUser } from "@/server/auth";

type ProfileField = "fullName";

export async function updateProfile(
  _prev: FormState<ProfileField>,
  formData: FormData,
): Promise<FormState<ProfileField>> {
  const user = await requireUser();
  const raw = { fullName: String(formData.get("fullName") ?? "") };
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: toFieldErrors<ProfileField>(parsed.error.issues),
      values: raw,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", user.id);

  if (error) {
    return { status: "error", message: "Opslaan lukte niet. Probeer het opnieuw.", values: raw };
  }

  refresh();
  return { status: "success", message: "Je gegevens zijn opgeslagen.", values: raw };
}
