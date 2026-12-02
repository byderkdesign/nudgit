import { z } from "zod";

export const signInSchema = z.object({
  email: z.email("Vul een geldig e-mailadres in.").trim().toLowerCase(),
  password: z.string().min(1, "Vul je wachtwoord in."),
});

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Vul je naam in.")
    .max(120, "Je naam mag maximaal 120 tekens zijn."),
  email: z.email("Vul een geldig e-mailadres in.").trim().toLowerCase(),
  password: z
    .string()
    .min(10, "Je wachtwoord moet minimaal 10 tekens zijn.")
    .max(72, "Je wachtwoord mag maximaal 72 tekens zijn."),
});

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Vul je naam in.")
    .max(120, "Je naam mag maximaal 120 tekens zijn."),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Vul een geldig e-mailadres in.").trim().toLowerCase(),
});

export const setPasswordSchema = z.object({
  password: z
    .string()
    .min(10, "Je wachtwoord moet minimaal 10 tekens zijn.")
    .max(72, "Je wachtwoord mag maximaal 72 tekens zijn."),
});
