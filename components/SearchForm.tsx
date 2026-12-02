import type { Dict, Locale } from "@/lib/i18n";

/** `compact` : champ unique avec loupe (barre d'en-tete) ; sinon champ + bouton (tiroir, barre deployee). */
export default function SearchForm({ lang, dict, autoFocus, compact }: { lang: Locale; dict: Dict; autoFocus?: boolean; compact?: boolean }) {
  return (
    <form action={`/${lang}/search`} method="get" role="search" className={compact ? "searchform compact" : "searchform"}>
      <input type="search" name="q" required maxLength={100} autoFocus={autoFocus} placeholder={dict.nav.search} aria-label={dict.a11y.searchLabel} />
      {compact ? (
        <button type="submit" className="mag" aria-label={dict.nav.search}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        </button>
      ) : <button type="submit" className="btn sm">{dict.nav.search}</button>}
    </form>
  );
}
