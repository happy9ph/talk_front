"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { LOCALES, LOCALE_NAMES, type Dict, type Locale } from "@/lib/i18n";

export default function Header({ lang, dict }: { lang: Locale; dict: Dict }) {
  const pathname = usePathname() ?? `/${lang}`;
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => { setOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setSearchOpen(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, searchOpen]);

  const rest = pathname.replace(new RegExp(`^/${lang}`), "");
  const n = dict.nav;
  const links = [
    { href: `/${lang}`, label: n.home },
    { href: `/${lang}/videos`, label: n.videos },
    { href: `/${lang}/preachings`, label: n.preachings },
    { href: `/${lang}/teachings`, label: n.teachings },
    { href: `/${lang}/podcasts`, label: n.podcasts },
    { href: `/${lang}/bible-stories`, label: n.bibleStories },
    { href: `/${lang}/about`, label: n.about },
  ];
  const isActive = (href: string) => (href === `/${lang}` ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const searchIcon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
  return (
    <header className="site">
      <div className="container bar">
        <Link href={`/${lang}`} className="brand" aria-label="Talk The Talk">
          <Logo size={44} /> <span className="wm">Talk <span>The Talk</span></span>
        </Link>
        <div className="nav-wrap" id="site-nav" data-open={open}>
          <nav className="main" aria-label={dict.a11y.mainNav}>
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>{l.label}</Link>
            ))}
          </nav>
          <form className="search" role="search" action={`/${lang}/videos`} method="get">
            <input type="search" name="q" placeholder={n.search} aria-label={n.search} maxLength={100} />
            <button type="submit" aria-label={n.search}>{searchIcon}</button>
          </form>
          <Link href={`/${lang}/support`} className="btn drawer-only">{n.support}</Link>
        </div>
        <div className="actions">
          <button type="button" className="search-toggle" aria-expanded={searchOpen} aria-controls="site-search" aria-label={n.search} onClick={() => setSearchOpen((v) => !v)}>{searchIcon}</button>
          <Link href={`/${lang}/support`} className="btn sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 2.6 5 6 5c2 0 3.4 1.1 4 2.2h4C14.600 6.100 16 5 18 5c3.400 0 5 3.600 3.600 6.800C19.500 16.400 12 21 12 21Z" /></svg>
            {n.support}
          </Link>
          <div className="lang" role="group" aria-label={dict.lang.label}>
            {LOCALES.map((l) => (
              <a key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} title={LOCALE_NAMES[l]} aria-current={l === lang ? "true" : undefined}
                 onClick={() => { document.cookie = `ttt_lang=${l}; path=/; max-age=31536000; samesite=lax`; }}>
                {l.toUpperCase()}
              </a>
            ))}
          </div>
          <button type="button" className="toggle" aria-expanded={open} aria-controls="site-nav" aria-label={dict.a11y.menu} onClick={() => setOpen((v) => !v)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {searchOpen && (
        <div className="searchbar" id="site-search">
          <div className="container">
            <form className="search" role="search" action={`/${lang}/videos`} method="get">
              <input type="search" name="q" placeholder={dict.videos.searchPlaceholder} aria-label={n.search} maxLength={100} autoFocus />
              <button type="submit" aria-label={n.search}>{searchIcon}</button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
