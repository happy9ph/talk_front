// Memes limites que l'API (talk_back, DonationCheckoutCreate), qui reste seule juge.
export const MIN_AMOUNT = 5;
export const MAX_AMOUNT = 50_000;
export type DonationValues = { amount: string; method: "mobile_money" | "card"; name: string; email: string; phone: string };
export type DonationField = "amount" | "name" | "email" | "phone";

/** « 1 000,50 » -> 1000.5 ; NaN si la saisie n'est pas un montant. */
export function parseAmount(s: string): number {
  const clean = s.replace(/\s/g, "").replace(",", ".");
  return /^\d+(\.\d{1,2})?$/.test(clean) ? Number(clean) : NaN;
}
export const cleanPhone = (s: string) => s.replace(/[\s().-]/g, "");

export function invalidFields(v: DonationValues): DonationField[] {
  const amount = parseAmount(v.amount);
  const phone = cleanPhone(v.phone);
  const bad: DonationField[] = [];
  if (!(amount >= MIN_AMOUNT && amount <= MAX_AMOUNT)) bad.push("amount");
  if (v.name.trim().length < 2) bad.push("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) bad.push("email");
  if (phone ? !/^\+?\d{9,15}$/.test(phone) : v.method === "mobile_money") bad.push("phone");
  return bad;
}
