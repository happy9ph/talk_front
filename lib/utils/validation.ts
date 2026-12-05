import type { Dict } from "@/lib/i18n";
import { fmt } from "./text";

// Validation locale du formulaire de contact (aucun envoi serveur dans cette version).
export const MIN_MESSAGE = 20;
export type ContactValues = { name: string; email: string; subject: string; message: string; consent: boolean };
export type ContactErrors = Partial<Record<keyof ContactValues, string>>;
export const EMPTY_CONTACT: ContactValues = { name: "", email: "", subject: "general", message: "", consent: false };

export function validateContact(v: ContactValues, t: Dict["contact"]): ContactErrors {
  const e: ContactErrors = {};
  if (!v.name.trim()) e.name = t.required;
  if (!v.email.trim()) e.email = t.required;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = t.invalidEmail;
  if (!v.message.trim()) e.message = t.required;
  else if (v.message.trim().length < MIN_MESSAGE) e.message = fmt(t.tooShort, { min: MIN_MESSAGE });
  if (!v.consent) e.consent = t.consentRequired;
  return e;
}
