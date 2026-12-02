"use client";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n";

/** Garde la page courante ET la recherche/filtres : la query est reprise au clic. */
export default function LangSwitcher({ lang, label, variant }: { lang: Locale; label: string; variant: "menu" | "pills" }) {
  const pathname = usePathname() ?? `/${lang}`;
  const rest = pathname.replace(new RegExp(`^/${lang}`), "");
  const links = LOCALES.map((l) => (
    <a key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}
      onClick={(e) => {
        document.cookie = `ttt_lang=${l}; path=/; max-age=31536000; samesite=lax`;
        e.currentTarget.search = window.location.search;
      }}>
      {variant === "pills" ? l.toUpperCase() : LOCALE_NAMES[l]}
    </a>
  ));
  if (variant === "pills") return <div className="lang-pills" role="group" aria-label={label}>{links}</div>;
  return (
    <details className="lang-menu">
      <summary aria-label={`${label} : ${LOCALE_NAMES[lang]}`}><span aria-hidden="true">🌐</span> {lang.toUpperCase()}</summary>
      <div className="lang-list" role="group" aria-label={label}>{links}</div>
    </details>
  );
}
