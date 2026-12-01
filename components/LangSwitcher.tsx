"use client";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n";

/** Garde la page courante ET la recherche/filtres : la query est reprise au clic (pas de Suspense necessaire). */
export default function LangSwitcher({ lang, label }: { lang: Locale; label: string }) {
  const pathname = usePathname() ?? `/${lang}`;
  const rest = pathname.replace(new RegExp(`^/${lang}`), "");
  return (
    <div className="lang" role="group" aria-label={label}>
      {LOCALES.map((l) => (
        <a key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} title={LOCALE_NAMES[l]} aria-current={l === lang ? "true" : undefined}
          onClick={(e) => {
            document.cookie = `ttt_lang=${l}; path=/; max-age=31536000; samesite=lax`;
            e.currentTarget.search = window.location.search;
          }}>
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
