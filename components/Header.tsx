"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LangSwitcher from "./LangSwitcher";
import SearchForm from "./SearchForm";
import { SECTIONS } from "@/lib/sections";
import type { Dict, Locale } from "@/lib/i18n";

export default function Header({ lang, dict }: { lang: Locale; dict: Dict }) {
  const pathname = usePathname() ?? `/${lang}`;
  const [open, setOpen] = useState(false);
  const n = dict.nav;
  const links = [
    { href: `/${lang}`, label: n.home, exact: true },
    { href: `/${lang}/videos`, label: n.videos },
    ...SECTIONS.map((s) => ({ href: `/${lang}/${s.slug}`, label: n[s.navKey] })),
    { href: `/${lang}/about`, label: n.about },
  ];
  const isCurrent = (l: { href: string; exact?: boolean }) => (l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const navLinks = links.map((l) => (
    <Link key={l.href} href={l.href} aria-current={isCurrent(l) ? "page" : undefined}>{l.label}</Link>
  ));

  return (
    <header className="site">
      <div className="container bar">
        <Link href={`/${lang}`} className="brand">Talk <span>The Talk</span></Link>
        <nav className="main desktop-only" aria-label={dict.a11y.mainNav}>{navLinks}</nav>
        <SearchForm lang={lang} dict={dict} className="hsearch desktop-only" />
        <Link href={`/${lang}/support`} className="btn desktop-only">{n.support}</Link>
        <LangSwitcher lang={lang} label={dict.lang.label} />
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? dict.a11y.closeMenu : dict.a11y.openMenu} onClick={() => setOpen((v) => !v)}>
          <span aria-hidden="true">{open ? "✕" : "☰"}</span>
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <div className="container">
            <SearchForm lang={lang} dict={dict} className="msearch" />
            <nav aria-label={dict.a11y.mainNav}>{navLinks}<Link href={`/${lang}/support`} aria-current={pathname === `/${lang}/support` ? "page" : undefined}>{n.support}</Link></nav>
          </div>
        </div>
      )}
    </header>
  );
}
