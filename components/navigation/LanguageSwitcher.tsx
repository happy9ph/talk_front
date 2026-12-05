"use client";
import { usePathname } from "next/navigation";
import { LANG_COOKIE, LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n";

// Selecteur discret : conserve la page courante (meme chemin, meme slug) et les filtres (query string).
// Le choix est memorise dans un cookie fonctionnel pour les visites suivantes.
export default function LanguageSwitcher({ lang, label, switchTo, variant = "pill" }: { lang: Locale; label: string; switchTo: string; variant?: "pill" | "list" }) {
  const pathname = usePathname() ?? `/${lang}`;
  const rest = pathname.replace(new RegExp(`^/${lang}(?=/|$)`), "");
  const go = (e: React.MouseEvent<HTMLAnchorElement>, l: Locale) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.location.assign(`/${l}${rest}${window.location.search}`);
  };
  return (
    <div className={`lang lang-${variant}`} role="group" aria-label={label}>
      {LOCALES.map((l) => (
        <a key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}
          aria-label={`${switchTo} ${LOCALE_NAMES[l]}`} onClick={(e) => go(e, l)}>
          {variant === "list" ? LOCALE_NAMES[l] : l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
