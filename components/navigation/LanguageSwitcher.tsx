"use client";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { LANG_COOKIE, LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n";

// Selecteur de langue : conserve la page courante (meme chemin, meme slug) et les filtres (query string).
// Le choix est memorise dans un cookie fonctionnel pour les visites suivantes.
// "menu" (en-tete) : bouton compact (globe + code) qui ouvre la liste des 4 langues. "list" (menu mobile) : liste complete.
export default function LanguageSwitcher({ lang, label, switchTo, variant = "menu" }: { lang: Locale; label: string; switchTo: string; variant?: "menu" | "list" }) {
  const pathname = usePathname() ?? `/${lang}`;
  const rest = pathname.replace(new RegExp(`^/${lang}(?=/|$)`), "");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btn.current?.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const items = Array.from(root.current?.querySelectorAll<HTMLElement>(".lang-menu a") ?? []);
        const i = items.indexOf(document.activeElement as HTMLElement);
        items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, l: Locale) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.location.assign(`/${l}${rest}${window.location.search}`);
  };
  const links = LOCALES.map((l) => (
    <a key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}
      aria-label={`${switchTo} ${LOCALE_NAMES[l]}`} onClick={(e) => go(e, l)}>
      {variant === "list" ? LOCALE_NAMES[l] : <><span className="lm-name">{LOCALE_NAMES[l]}</span><span className="lm-code">{l.toUpperCase()}</span></>}
    </a>
  ));

  if (variant === "list") return <div className="lang lang-list" role="group" aria-label={label}>{links}</div>;
  return (
    <div className="lang lang-dd" ref={root}>
      <button ref={btn} type="button" className="lang-btn" aria-expanded={open} aria-controls={listId}
        onClick={() => setOpen((v) => !v)}>
        <Icon name="globe" size={17} /> <span>{lang.toUpperCase()}</span><span className="sr-only"> · {label} : {LOCALE_NAMES[lang]}</span> <Icon name="chevronDown" size={14} />
      </button>
      <div className="lang-menu" id={listId} role="group" aria-label={label} hidden={!open}>{links}</div>
    </div>
  );
}
