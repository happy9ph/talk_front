import type { Dict, Locale } from "@/lib/i18n";

export default function SearchForm({ lang, dict, autoFocus }: { lang: Locale; dict: Dict; autoFocus?: boolean }) {
  return (
    <form action={`/${lang}/search`} method="get" role="search" className="searchform">
      <input type="search" name="q" required maxLength={100} autoFocus={autoFocus} placeholder={dict.nav.search} aria-label={dict.a11y.searchLabel} />
      <button type="submit" className="btn sm">{dict.nav.search}</button>
    </form>
  );
}
