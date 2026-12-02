import Link from "next/link";
import { SECTIONS } from "@/lib/sections";
import type { Dict, Locale } from "@/lib/i18n";

export default function CategoryTiles({ lang, dict }: { lang: Locale; dict: Dict }) {
  return (
    <section className="tiles-section" aria-labelledby="browse-title">
      <div className="container">
        <h2 id="browse-title">{dict.home.browseTitle}</h2>
        <p className="sub">{dict.home.browseSub}</p>
        <ul className="tiles">
          {SECTIONS.map((s, k) => (
            <li key={s.slug}>
              <Link href={`/${lang}/${s.slug}`} className={`tile t${k}`}>
                <span className="tile-name">{dict.sections[s.type].title}</span>
                <span className="tile-desc">{dict.sections[s.type].description}</span>
                <span className="tile-go" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
