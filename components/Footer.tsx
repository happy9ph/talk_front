import Link from "next/link";
import Logo from "./Logo";
import type { Dict, Locale } from "@/lib/i18n";

export default function Footer({ lang, dict }: { lang: Locale; dict: Dict }) {
  const n = dict.nav, f = dict.footer;
  const col = (title: string, items: { href: string; label: string }[]) => (
    <div>
      <h2>{title}</h2>
      <ul>{items.map((i) => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="site">
      <div className="container">
        <div className="cols">
          <div>
            <Link href={`/${lang}`} className="brand" aria-label="Talk The Talk"><Logo size={48} /> <span className="wm">Talk <span>The Talk</span></span></Link>
            <p className="tagline">{f.tagline}</p>
          </div>
          {col(f.explore, [
            { href: `/${lang}/videos`, label: n.videos }, { href: `/${lang}/preachings`, label: n.preachings },
            { href: `/${lang}/teachings`, label: n.teachings }, { href: `/${lang}/podcasts`, label: n.podcasts },
            { href: `/${lang}/bible-stories`, label: n.bibleStories },
          ])}
          {col(f.organisation, [
            { href: `/${lang}/about`, label: n.about }, { href: `/${lang}/support`, label: n.support }, { href: `/${lang}/contact`, label: n.contact },
          ])}
          {col(f.legalTitle, [
            { href: `/${lang}/privacy`, label: f.privacy }, { href: `/${lang}/terms`, label: f.terms }, { href: `/${lang}/legal`, label: f.notice },
          ])}
        </div>
        <div className="bottom">
          <span>© {new Date().getFullYear()} Talk The Talk. {f.rights}</span>
          <span>{f.founded}</span>
        </div>
      </div>
    </footer>
  );
}
