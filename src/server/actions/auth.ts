"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { routes } from "@/lib/routes";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { type FormState, toFieldErrors } from "@/lib/form-state";
import { signInSchema, signUpSchema } from "@/lib/validation/auth";
import { getSiteUrl } from "@/server/site-url";

type SignInField = "email" | "password";
type SignUpField = "fullName" | "email" | "password";

export async function signIn(
  _prev: FormState<SignInField>,
  formData: FormData,
): Promise<FormState<SignInField>> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: toFieldErrors<SignInField>(parsed.error.issues),
      values: { email: raw.email },
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? "Bevestig eerst je e-mailadres via de link in je inbox."
        : "Dit e-mailadres en wachtwoord horen niet bij elkaar.";
    return { status: "error", message, values: { email: raw.email } };
  }

  redirect(safeRedirectPath(formData.get("next"), routes.app));
}

export async function signUp(
  _prev: FormState<SignUpField>,
  formData: FormData,
): Promise<FormState<SignUpField>> {
  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const parsed = signUpSchema.safeParse(raw);
  const values = { fullName: raw.fullName, email: raw.email };
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: toFieldErrors<SignUpField>(parsed.error.issues),
      values,
    };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${siteUrl}${routes.authCallback}?next=${routes.app}`,
    },
  });

  if (error) {
    const message =
      error.code === "weak_password"
        ? "Kies een sterker wachtwoord, bijvoorbeeld een zin van een paar woorden."
        : error.code === "over_email_send_rate_limit"
          ? "Er zijn net te veel pogingen gedaan. Probeer het over een paar minuten opnieuw."
          : "Registreren lukte niet. Probeer het opnieuw.";
    return { status: "error", message, values };
  }

  // E-mailbevestiging uit: direct ingelogd.
  if (data.session) redirect(routes.app);

  // Bewust dezelfde melding of het adres al bestaat of niet (geen account-enumeratie).
  return {
    status: "success",
    message: `Bijna klaar! We hebben een bevestigingslink gestuurd naar ${parsed.data.email}.`,
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(routes.login);
}
