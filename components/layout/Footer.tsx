import Link from "next/link";
import SocialLinks from "@/components/ui/SocialLinks";
import Logo from "@/components/ui/Logo";
import { SLOGAN } from "@/lib/config";
import type { Dict, Locale } from "@/lib/i18n";
import { TYPE_SECTION } from "@/lib/routes";
import type { ContentType } from "@/lib/types/content";

export default function Footer({ lang, dict, types }: { lang: Locale; dict: Dict; types: ContentType[] }) {
  const n = dict.nav, f = dict.footer;
  const formats = ([["preaching", n.preachings], ["teaching", n.teachings], ["podcast", n.podcasts], ["bible-story", n.bibleStories]] as const)
    .filter(([t]) => types.includes(t)).map(([t, label]) => ({ href: `/${lang}/${TYPE_SECTION[t]}`, label }));
  const col = (title: string, items: { href: string; label: string }[]) => (
    <div>
      <h2>{title}</h2>
      <ul>{items.map((i) => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="cols">
          <div>
            <Link href={`/${lang}`} className="brand" aria-label="Talk The Talk"><Logo size={44} /> <span className="wm">Talk The Talk</span></Link>
            <p className="footer-slogan" lang="en">{SLOGAN}.</p>
            <p className="tagline">{f.tagline}</p>
            <SocialLinks label={f.follow} className="footer-social" />
          </div>
          {col(f.explore, [
            { href: `/${lang}/shows`, label: n.shows }, { href: `/${lang}/videos`, label: n.videos }, { href: `/${lang}/clips`, label: n.clips },
            ...formats, { href: `/${lang}/search`, label: n.search },
          ])}
          {col(f.organisation, [
            { href: `/${lang}/about`, label: n.about }, { href: `/${lang}/events`, label: n.events }, { href: `/${lang}/support`, label: n.support }, { href: `/${lang}/contact`, label: n.contact },
          ])}
          {col(f.legalTitle, [
            { href: `/${lang}/privacy`, label: f.privacy }, { href: `/${lang}/terms`, label: f.terms },
            { href: `/${lang}/cookies`, label: f.cookies }, { href: `/${lang}/legal`, label: f.notice },
          ])}
        </div>
        <div className="bottom">
          <span>© {new Date().getFullYear()} Talk The Talk. {f.rights}</span>
          <span className="founded">{f.founded}</span>
        </div>
      </div>
    </footer>
  );
}
