import type { Dict, Locale } from "@/lib/i18n";

export default function SearchForm({ lang, dict, className }: { lang: Locale; dict: Dict; className?: string }) {
  return (
    <form action={`/${lang}/search`} method="get" role="search" className={className}>
      <input type="search" name="q" required maxLength={100} placeholder={dict.nav.search} aria-label={dict.a11y.searchLabel} />
    </form>
  );
}
