"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LanguageSwitcher from "@/components/navigation/LanguageSwitcher";
import SearchBar from "@/components/navigation/SearchBar";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { SLOGAN } from "@/lib/config";
import type { HeaderDict, Locale } from "@/lib/i18n";

// En-tete volontairement court : 4 entrees. Predications, enseignements et Bible Stories sont regroupes
// sous "Videos" (sous-navigation sur ces pages), le reste vit dans le menu mobile et le pied de page.
export default function Header({ lang, dict }: { lang: Locale; dict: HeaderDict }) {
  const pathname = usePathname() ?? `/${lang}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);

  // Pages d'emission : l'en-tete est transparent par-dessus la grande image du bandeau, puis redevient opaque au defilement.
  const overlay = /^\/[a-z]{2}\/shows\/[^/]+(\/videos)?\/?$/.test(pathname);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);
  const transparent = overlay && !scrolled && !menuOpen && !searchOpen;

  // Accueil : l'en-tete est range au-dessus de l'ecran tant que le mur video occupe le haut de page,
  // puis glisse en verre depoli des que l'on defile (et se range a nouveau tout en haut).
  // Il reste dans le DOM et focalisable : la navigation clavier le fait apparaitre (:focus-within en CSS).
  const home = pathname === `/${lang}` || pathname === `/${lang}/`;
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!home) return;
    const onScroll = () => setPast(window.scrollY > Math.min(120, window.innerHeight * 0.12));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);
  // Le bouton menu du hero (VideoWall) peut aussi la faire descendre sans defiler : evenement "ttt:nav".
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!home) return;
    const onNav = (e: Event) => setShown(Boolean((e as CustomEvent<boolean>).detail));
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setShown(false); };
    // Un clic ailleurs que dans l'en-tete (ou sur le bouton du hero) la range de nouveau.
    const onDown = (e: PointerEvent) => { const t = e.target as Element | null; if (t && !t.closest(".site-header, .wb-menu")) setShown(false); };
    window.addEventListener("ttt:nav", onNav);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("ttt:nav", onNav); document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [home]);
  useEffect(() => { setShown(false); }, [pathname]);
  useEffect(() => { window.dispatchEvent(new CustomEvent("ttt:nav-state", { detail: shown })); }, [shown]);
  const tucked = home && !past && !shown && !menuOpen && !searchOpen;

  useEffect(() => {
    if (!searchOpen) return;
    searchRef.current?.querySelector("input")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setSearchOpen(false); searchBtnRef.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  // Menu mobile : Echap pour fermer, focus piege dans le menu puis rendu au bouton, defilement de la page bloque.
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

  const n = dict.nav;
  const p = (s: string) => `/${lang}${s}`;
  const under = (...paths: string[]) => paths.some((s) => pathname === p(s) || pathname.startsWith(`${p(s)}/`));
  const links = [
    { href: p("/shows"), label: n.shows, active: under("/shows") },
    { href: p("/videos"), label: n.videos, active: under("/videos", "/preachings", "/teachings", "/bible-stories") },
    { href: p("/podcasts"), label: n.podcasts, active: under("/podcasts") },
    { href: p("/about"), label: n.about, active: under("/about") },
  ];
  const secondary = [
    { href: p("/clips"), label: n.clips }, { href: p("/preachings"), label: n.preachings }, { href: p("/teachings"), label: n.teachings },
    { href: p("/bible-stories"), label: n.bibleStories }, { href: p("/events"), label: n.events }, { href: p("/contact"), label: n.contact },
  ];

  return (
    <header className={`site-header${overlay ? " is-overlay" : ""}${transparent ? " is-transparent" : ""}${home ? " is-home" : ""}${tucked ? " is-tucked" : ""}`}>
      <div className="container bar">
        <Link href={p("")} className="brand">
          <Logo size={34} /> <span className="wm">Talk The Talk<small lang="en"><span className="sr-only">{SLOGAN}</span><span className="wm-track" aria-hidden="true">{Array.from(SLOGAN.toUpperCase(), (c, i) => <span key={i}>{c === " " ? "\u00a0" : c}</span>)}</span></small></span><span className="sr-only"> — {n.home}</span>
        </Link>
        <nav className="main-nav" aria-label={dict.a11y.mainNav}>
          {links.map((l) => <Link key={l.href} href={l.href} aria-current={l.active ? "page" : undefined}>{l.label}</Link>)}
        </nav>
        <div className="actions">
          <button ref={searchBtnRef} type="button" className="icon-btn" aria-expanded={searchOpen} aria-controls="header-search"
            aria-label={n.search} onClick={() => setSearchOpen((v) => !v)}>
            <Icon name={searchOpen ? "close" : "search"} size={19} strokeWidth={2} />
          </button>
          <ThemeToggle label={dict.a11y.darkMode} />
          <div className="desktop-only"><LanguageSwitcher lang={lang} label={dict.lang.label} switchTo={dict.lang.switchTo} /></div>
          <Link href={p("/support")} className="btn sm support-btn">{n.support}</Link>
          <button ref={toggleRef} type="button" className="icon-btn menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-menu"
            aria-label={menuOpen ? dict.a11y.closeMenu : dict.a11y.menu} onClick={() => { setSearchOpen(false); setMenuOpen((v) => !v); }}>
            <Icon name={menuOpen ? "close" : "menu"} size={21} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="header-search" id="header-search" ref={searchRef} hidden={!searchOpen}>
        <div className="container">
          <SearchBar lang={lang} placeholder={dict.search.placeholder} label={n.search} onDone={() => setSearchOpen(false)} />
        </div>
      </div>

      <div className="mobile-menu" id="mobile-menu" ref={drawerRef} hidden={!menuOpen}>
        <div className="container">
          <nav aria-label={dict.a11y.mainNav}>
            <ul className="mm-main">
              {links.map((l) => (
                <li key={l.href}><Link href={l.href} aria-current={l.active ? "page" : undefined} onClick={() => setMenuOpen(false)}>{l.label}</Link></li>
              ))}
            </ul>
            <ul className="mm-secondary">
              {secondary.map((l) => (
                <li key={l.href}><Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="mobile-lang">
            <span>{dict.lang.label}</span>
            <LanguageSwitcher lang={lang} label={dict.lang.label} switchTo={dict.lang.switchTo} variant="list" />
          </div>
          <Link href={p("/support")} className="btn btn-block" onClick={() => setMenuOpen(false)}>{n.support}</Link>
        </div>
      </div>
    </header>
  );
}
