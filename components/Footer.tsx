import Link from "next/link";
import Logo from "./Logo";
import { SECTIONS } from "@/lib/sections";
import type { Dict, Locale } from "@/lib/i18n";

export default function Footer({ lang, dict }: { lang: Locale; dict: Dict }) {
  const n = dict.nav;
  return (
    <footer className="site">
      <div className="container">
        <div className="fgrid">
          <div>
            <strong className="brand"><Logo size={32} /><span>Talk <b>The Talk</b></span></strong>
            <p className="fsmall">{dict.meta.description}</p>
          </div>
          <nav aria-label={dict.footer.explore}>
            <h2>{dict.footer.explore}</h2>
            <Link href={`/${lang}/videos`}>{n.videos}</Link>
            <Link href={`/${lang}/shows`}>{n.shows}</Link>
            {SECTIONS.map((s) => <Link key={s.slug} href={`/${lang}/${s.slug}`}>{n[s.navKey]}</Link>)}
            <Link href={`/${lang}/about`}>{n.about}</Link>
            <Link href={`/${lang}/support`}>{n.support}</Link>
          </nav>
          <nav aria-label={dict.footer.legal}>
            <h2>{dict.footer.legal}</h2>
            <Link href={`/${lang}/privacy`}>{n.privacy}</Link>
            <Link href={`/${lang}/terms`}>{n.terms}</Link>
          </nav>
        </div>
        <p className="fsmall fbottom">© {new Date().getFullYear()} Talk The Talk · {dict.footer.founded} · {dict.footer.rights}</p>
      </div>
    </footer>
  );
}
