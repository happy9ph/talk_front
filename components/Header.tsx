"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LangSwitcher from "./LangSwitcher";
import Logo from "./Logo";
import SearchForm from "./SearchForm";
import { SECTIONS } from "@/lib/sections";
import type { Dict, Locale } from "@/lib/i18n";

export default function Header({ lang, dict }: { lang: Locale; dict: Dict }) {
  const pathname = usePathname() ?? `/${lang}`;
  const isHome = pathname === `/${lang}`;
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const n = dict.nav;

  const links = [
    { href: `/${lang}`, label: n.home, exact: true },
    { href: `/${lang}/videos`, label: n.videos },
    ...SECTIONS.map((s) => ({ href: `/${lang}/${s.slug}`, label: n[s.navKey] })),
    { href: `/${lang}/about`, label: n.about },
  ];
  const isCurrent = (l: { href: string; exact?: boolean }) => (l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`));

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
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

  const transparent = isHome && !scrolled && !drawer && !search;
  const navLinks = links.map((l) => <Link key={l.href} href={l.href} aria-current={isCurrent(l) ? "page" : undefined}>{l.label}</Link>);

  return (
    <>
    <header className={`site ${transparent ? "over" : "solid"}`}>
      <div className="container bar">
        <Link href={`/${lang}`} className="brand" aria-label="Talk The Talk"><Logo /><span>Talk <b>The Talk</b></span></Link>
        <nav className="main" aria-label={dict.a11y.mainNav}>{navLinks}</nav>
        <div className="actions">
          <button type="button" className="icon-btn" aria-expanded={search} aria-controls="searchbar"
            aria-label={search ? dict.a11y.closeSearch : dict.a11y.openSearch} onClick={() => setSearch((v) => !v)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{search ? <path d="M6 6l12 12M18 6L6 18" /> : <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>}</svg>
          </button>
          <div className="lang-desktop"><LangSwitcher lang={lang} label={dict.lang.label} variant="menu" /></div>
          <Link href={`/${lang}/support`} className="btn sm support-btn">{n.support}</Link>
          <button type="button" className="icon-btn burger" aria-expanded={drawer} aria-controls="drawer" aria-label={dict.a11y.openMenu} onClick={() => setDrawer(true)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
      </div>
      {search && (
        <div id="searchbar" className="searchbar"><div className="container"><SearchForm lang={lang} dict={dict} autoFocus /></div></div>
      )}
    </header>
    {drawer && (
      <>
        <div className="scrim" onClick={() => setDrawer(false)} aria-hidden="true" />
        <aside id="drawer" ref={drawerRef} className="drawer" role="dialog" aria-modal="true" aria-label={dict.a11y.menu} onKeyDown={onDrawerKey}>
          <div className="drawer-head">
            <span className="brand"><Logo /><span>Talk <b>The Talk</b></span></span>
            <button ref={closeRef} type="button" className="icon-btn" aria-label={dict.a11y.closeMenu} onClick={() => setDrawer(false)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <SearchForm lang={lang} dict={dict} />
          <nav aria-label={dict.a11y.mainNav}>{navLinks}</nav>
          <Link href={`/${lang}/support`} className="btn block">{n.support}</Link>
          <div className="drawer-foot">
            <LangSwitcher lang={lang} label={dict.lang.label} variant="pills" />
            <div className="legal"><Link href={`/${lang}/privacy`}>{n.privacy}</Link><Link href={`/${lang}/terms`}>{n.terms}</Link></div>
          </div>
        </aside>
      </>
    )}
    </>
  );
}
