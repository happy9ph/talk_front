// Moyens de don affiches sur la page Soutenir.
// ⚠️ A REMPLIR PAR TALK THE TALK. Toutes les valeurs sont volontairement vides (null) : aucune coordonnee n'est inventee.
// Tant qu'une valeur est vide, la page affiche « A communiquer » et n'invite pas a envoyer d'argent.
// Ces informations sont publiques (elles s'affichent sur le site) : n'ajoutez ici aucun secret ni cle d'API.

export type MobileMoneyAccount = { provider: string; number: string | null; name: string | null };

export const SUPPORT_DETAILS = {
  /** Motif / reference a indiquer avec chaque don. A confirmer par l'equipe. */
  reference: "Don Talk The Talk" as string | null,
  /** Operateurs proposes. Retirez ceux qui ne seront pas utilises. */
  mobileMoney: [
    { provider: "Airtel Money", number: null, name: null },
    { provider: "MTN MoMo", number: null, name: null },
    { provider: "Zamtel Money", number: null, name: null },
  ] as MobileMoneyAccount[],
  bank: {
    bankName: null as string | null,
    accountName: null as string | null,
    accountNumber: null as string | null,
    iban: null as string | null,
    swift: null as string | null,
  },
  /** Liens vers les pages de paiement heberges par le prestataire (Stripe Payment Link, PayPal.me, Flutterwave...). */
  online: {
    cardUrl: null as string | null,
    paypalUrl: null as string | null,
  },
  onsite: {
    address: null as string | null,
    schedule: null as string | null,
  },
};

/** true des qu'au moins une coordonnee de don reelle est renseignee. */
export const hasSupportDetails = () => {
  const s = SUPPORT_DETAILS;
  return s.mobileMoney.some((m) => m.number) || Object.values(s.bank).some(Boolean) || Object.values(s.online).some(Boolean) || !!s.onsite.address;
};

/** Dons en ligne ouverts. A activer sur Vercel seulement quand les cles du prestataire sont saisies cote API. */
export const DONATIONS_ONLINE = process.env.DONATIONS_ONLINE === "true";
