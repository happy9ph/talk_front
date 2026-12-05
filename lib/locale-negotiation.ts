// Negociation de la langue pour le middleware (sans dependance a Next pour pouvoir etre testee unitairement).
// Ordre : cookie de choix explicite (ttt_lang) > Accept-Language trie par coefficient q (RFC 9110) > langue par defaut.

export type Negotiable<L extends string> = { supported: readonly L[]; fallback: L };

type Pref = { tag: string; q: number; index: number };

/** Analyse un en-tete Accept-Language. Les entrees invalides sont ignorees ; q=0 signifie « refuse ». */
export function parseAcceptLanguage(header: string | null | undefined): Pref[] {
  if (!header) return [];
  const prefs: Pref[] = [];
  header.split(",").forEach((part, index) => {
    const [rawTag, ...params] = part.trim().split(";");
    const tag = rawTag.trim().toLowerCase();
    if (!tag || !/^(\*|[a-z]{1,8}(-[a-z0-9]{1,8})*)$/.test(tag)) return;
    let q = 1;
    for (const p of params) {
      const [k, v] = p.split("=").map((x) => x.trim().toLowerCase());
      if (k !== "q") continue;
      if (!v || !/^(0(\.\d{0,3})?|1(\.0{0,3})?)$/.test(v)) return; // q invalide : entree ignoree
      q = Number(v);
    }
    if (q > 0) prefs.push({ tag, q, index });
  });
  return prefs.sort((a, b) => b.q - a.q || a.index - b.index);
}

/** Choisit la meilleure langue prise en charge pour l'en-tete donne, ou null. */
export function matchAcceptLanguage<L extends string>(header: string | null | undefined, supported: readonly L[]): L | null {
  for (const { tag } of parseAcceptLanguage(header)) {
    if (tag === "*") return null; // « n'importe laquelle » : on laisse la langue par defaut s'appliquer
    const primary = tag.split("-")[0];
    const hit = supported.find((l) => l === tag || l === primary);
    if (hit) return hit;
  }
  return null;
}

export function negotiateLocale<L extends string>(
  { cookie, acceptLanguage }: { cookie?: string | null; acceptLanguage?: string | null },
  { supported, fallback }: Negotiable<L>,
): L {
  const fromCookie = supported.find((l) => l === cookie);
  if (fromCookie) return fromCookie;
  return matchAcceptLanguage(acceptLanguage, supported) ?? fallback;
}
