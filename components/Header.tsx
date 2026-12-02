"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LangSwitcher from "./LangSwitcher";
import Logo from "./Logo";
import SearchForm from "./SearchForm";
import { SECTIONS } from "@/lib/sections";
import type { Dict, Locale } from "@/lib/i18n";

const Heart = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.3 5c2 0 3.6 1.1 5.7 3.4c2.1-2.3 3.7-3.4 5.7-3.4C21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21Z" /></svg>
);

export default function Header({ lang, dict }: { lang: Locale; dict: Dict }) {
  const pathname = usePathname() ?? `/${lang}`;
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const n = dict.nav;

  const main = [
    { href: `/${lang}/videos`, label: n.videos },
    { href: `/${lang}/shows`, label: n.shows },
    ...SECTIONS.map((s) => ({ href: `/${lang}/${s.slug}`, label: n[s.navKey] })),
  ];
  const more = [
    { href: `/${lang}/about`, label: n.about },
    { href: `/${lang}/privacy`, label: n.privacy },
    { href: `/${lang}/terms`, label: n.terms },
  ];
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const link = (l: { href: string; label: string }) => <Link key={l.href} href={l.href} aria-current={isCurrent(l.href) ? "page" : undefined}>{l.label}</Link>;

  useEffect(() => { setDrawer(false); setSearch(false); }, [pathname]);
  useEffect(() => {
    if (!search) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearch(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [search]);
  useEffect(() => {
    if (!drawer) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  // Echap ferme ; Tab reste dans le tiroir (piege a focus minimal).
  function onDrawerKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") { setDrawer(false); return; }
    if (e.key !== "Tab" || !drawerRef.current) return;
    const f = drawerRef.current.querySelectorAll<HTMLElement>("a[href], button, input, summary");
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  return (
    <>
      <header className="site">
        <div className="bar">
          <Link href={`/${lang}`} className="brand" aria-label="Talk The Talk"><Logo size={38} /><span>Talk <b>The Talk</b></span></Link>
          <nav className="main" aria-label={dict.a11y.mainNav}>
            {main.map(link)}
            <details className="more">
              <summary>{n.more} <span aria-hidden="true">▾</span></summary>
              <div className="more-list">{more.map(link)}</div>
            </details>
          </nav>
          <div className="actions">
            <div className="lang-desktop"><LangSwitcher lang={lang} label={dict.lang.label} variant="menu" /></div>
            <Link href={`/${lang}/support`} className="btn support-btn"><Heart /> {n.support}</Link>
            <div className="hsearch"><SearchForm lang={lang} dict={dict} compact /></div>
            <button type="button" className="icon-btn search-toggle" aria-expanded={search} aria-controls="searchbar"
              aria-label={search ? dict.a11y.closeSearch : dict.a11y.openSearch} onClick={() => setSearch((v) => !v)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{search ? <path d="M6 6l12 12M18 6L6 18" /> : <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>}</svg>
            </button>
            <button type="button" className="icon-btn burger" aria-expanded={drawer} aria-controls="drawer" aria-label={dict.a11y.openMenu} onClick={() => setDrawer(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
        {search && <div id="searchbar" className="searchbar"><div className="container"><SearchForm lang={lang} dict={dict} autoFocus /></div></div>}
      </header>
      {drawer && (
        <>
          <div className="scrim" onClick={() => setDrawer(false)} aria-hidden="true" />
          <aside id="drawer" ref={drawerRef} className="drawer" role="dialog" aria-modal="true" aria-label={dict.a11y.menu} onKeyDown={onDrawerKey}>
            <div className="drawer-head">
              <span className="brand"><Logo size={38} /><span>Talk <b>The Talk</b></span></span>
              <button ref={closeRef} type="button" className="icon-btn" aria-label={dict.a11y.closeMenu} onClick={() => setDrawer(false)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <SearchForm lang={lang} dict={dict} />
            <nav aria-label={dict.a11y.mainNav}>
              <Link href={`/${lang}`} aria-current={pathname === `/${lang}` ? "page" : undefined}>{n.home}</Link>
              {main.map(link)}{more.slice(0, 1).map(link)}
            </nav>
            <Link href={`/${lang}/support`} className="btn support-btn block"><Heart /> {n.support}</Link>
            <div className="drawer-foot">
              <LangSwitcher lang={lang} label={dict.lang.label} variant="pills" />
              <div className="legal">{more.slice(1).map(link)}</div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
