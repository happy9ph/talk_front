"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_NAMES, type Dict, type Locale } from "@/lib/i18n";

export default function Header({ lang, dict }: { lang: Locale; dict: Dict }) {
  const pathname = usePathname() ?? `/${lang}`;
  const rest = pathname.replace(new RegExp(`^/${lang}`), "") || "";
  const n = dict.nav;
  const links = [
    { href: `/${lang}`, label: n.home },
    { href: `/${lang}/videos`, label: n.videos },
    { href: `/${lang}/videos?type=preaching`, label: n.preachings },
    { href: `/${lang}/videos?type=teaching`, label: n.teachings },
    { href: `/${lang}/videos?type=podcast`, label: n.podcasts },
    { href: `/${lang}/videos?type=bible_story`, label: n.bibleStories },
    { href: `/${lang}/about`, label: n.about },
  ];
  return (
    <header className="site">
      <div className="container bar">
        <Link href={`/${lang}`} className="brand">Talk <span>The Talk</span></Link>
        <nav className="main" aria-label="Navigation principale">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={l.href.split("?")[0] === pathname && !l.href.includes("?") ? "page" : undefined}>{l.label}</Link>
          ))}
        </nav>
        <Link href={`/${lang}/support`} className="btn">{n.support}</Link>
        <div className="lang" role="group" aria-label={dict.lang.label}>
          {LOCALES.map((l) => (
            <a key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} title={LOCALE_NAMES[l]} aria-current={l === lang ? "true" : undefined}
               onClick={() => { document.cookie = `ttt_lang=${l}; path=/; max-age=31536000; samesite=lax`; }}>
              {l.toUpperCase()}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
