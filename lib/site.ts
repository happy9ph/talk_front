// Configuration publique du site (variables NEXT_PUBLIC_*, jamais de secret ici).
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

// Dons : desactives par defaut. Le Blueprint (4.9 / 12) interdit d'afficher un moyen de paiement
// avant validation juridique et financiere. Activation = flag "true" ET URL de paiement https.
export const DONATION_URL = process.env.NEXT_PUBLIC_DONATION_URL ?? "";
export const DONATION_CURRENCY = process.env.NEXT_PUBLIC_DONATION_CURRENCY ?? "USD";
export const DONATIONS_ENABLED =
  process.env.NEXT_PUBLIC_DONATIONS_ENABLED === "true" && DONATION_URL.startsWith("https://");
