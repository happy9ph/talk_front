"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LanguageSwitcher from "@/components/navigation/LanguageSwitcher";
import SearchBar from "@/components/navigation/SearchBar";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import type { HeaderDict, Locale } from "@/lib/i18n";

export default function Header({ lang, dict }: { lang: Locale; dict: HeaderDict }) {
  const pathname = usePathname() ?? `/${lang}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Fermeture apres navigation.
  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);

  // Menu mobile : Echap pour fermer, focus place dans le menu puis rendu au bouton, defilement de la page bloque.
  useEffect(() => {
    if (!menuOpen) return;
    const drawer = drawerRef.current;
    drawer?.querySelector<HTMLElement>("a, button, input")?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); toggleRef.current?.focus(); }
      if (e.key === "Tab" && drawer) {
        const f = Array.from(drawer.querySelectorAll<HTMLElement>("a, button, input"));
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); toggleRef.current?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); toggleRef.current?.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSearchOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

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

  return (
    <header className="site-header">
      <div className="container bar">
        <Link href={`/${lang}`} className="brand" aria-label={`Talk The Talk — ${n.home}`}>
          <Logo size={40} /> <span className="wm">Talk <span>The Talk</span></span>
        </Link>
        <nav className="main-nav" aria-label={dict.a11y.mainNav}>
          {links.map((l) => <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>{l.label}</Link>)}
        </nav>
        <div className="actions">
          <button type="button" className="icon-btn search-toggle" aria-expanded={searchOpen} aria-controls="header-search" aria-label={n.search}
            onClick={() => setSearchOpen((v) => !v)}><Icon name={searchOpen ? "close" : "search"} size={19} strokeWidth={2.1} /></button>
          <div className="desktop-only"><LanguageSwitcher lang={lang} label={dict.lang.label} switchTo={dict.lang.switchTo} /></div>
          <Link href={`/${lang}/support`} className="btn sm support-btn"><Icon name="heart" size={15} />{n.support}</Link>
          <button ref={toggleRef} type="button" className="icon-btn menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-menu"
            aria-label={menuOpen ? dict.a11y.closeMenu : dict.a11y.menu} onClick={() => setMenuOpen((v) => !v)}>
            <Icon name={menuOpen ? "close" : "menu"} size={21} strokeWidth={2.1} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="header-search" id="header-search">
          <div className="container">
            <SearchBar lang={lang} placeholder={dict.search.placeholder} label={n.search} autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      <div className="mobile-menu" id="mobile-menu" ref={drawerRef} hidden={!menuOpen}>
        <div className="container">
          <SearchBar lang={lang} placeholder={dict.search.placeholder} label={n.search} onDone={() => setMenuOpen(false)} />
          <nav aria-label={dict.a11y.mainNav}>
            <ul>
              {links.map((l) => (
                <li key={l.href}><Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined} onClick={() => setMenuOpen(false)}>{l.label}</Link></li>
              ))}
              <li><Link href={`/${lang}/contact`} onClick={() => setMenuOpen(false)}>{n.contact}</Link></li>
            </ul>
          </nav>
          <Link href={`/${lang}/support`} className="btn btn-block" onClick={() => setMenuOpen(false)}><Icon name="heart" size={16} />{n.support}</Link>
          <div className="mobile-lang">
            <span>{dict.lang.label}</span>
            <LanguageSwitcher lang={lang} label={dict.lang.label} switchTo={dict.lang.switchTo} variant="list" />
          </div>
        </div>
      </div>
    </header>
  );
}
