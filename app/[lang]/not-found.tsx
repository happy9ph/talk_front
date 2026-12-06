"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { getDict, localeFromPath } from "@/lib/i18n";

// not-found ne recoit pas les parametres : la langue est deduite du chemin.
// Page 404 utile : recherche directe et raccourcis vers les rubriques principales.
export default function NotFound() {
  const lang = localeFromPath(usePathname() ?? "");
  const d = getDict(lang);
  const e = d.errors;
  const links = [
    { href: `/${lang}/shows`, label: d.nav.shows }, { href: `/${lang}/videos`, label: d.nav.videos },
    { href: `/${lang}/podcasts`, label: d.nav.podcasts }, { href: `/${lang}/events`, label: d.nav.events },
    { href: `/${lang}/about`, label: d.nav.about },
  ];
  return (
    <section className="not-found">
      <div className="container">
        <p className="nf-code" aria-hidden="true">404</p>
        <h1>{e.notFoundTitle}</h1>
        <p>{e.notFoundText}</p>
        <form className="nf-search" role="search" action={`/${lang}/search`} method="get">
          <label className="sr-only" htmlFor="nf-q">{e.searchLabel}</label>
          <Icon name="search" size={18} />
          <input id="nf-q" name="q" type="search" placeholder={d.search.placeholder} autoComplete="off" />
          <button type="submit" className="btn">{e.searchGo}</button>
        </form>
        <nav className="nf-links" aria-label={e.suggest}>
          <p>{e.suggest}</p>
          <ul>{links.map((l) => <li key={l.href}><Link href={l.href} className="chip">{l.label}</Link></li>)}</ul>
        </nav>
        <Link href={`/${lang}`} className="btn ghost"><Icon name="chevronLeft" size={16} />{e.home}</Link>
      </div>
    </section>
  );
}
