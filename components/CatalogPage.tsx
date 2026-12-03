import Link from "next/link";
import ContentCard from "./ContentCard";
import { getCategories, listContents } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

const TYPES = ["video", "preaching", "teaching", "podcast", "bible_story", "testimony"];
const SORTS = ["recent", "featured", "oldest"] as const;
const LIMIT = 24;
export type SearchParams = Record<string, string | undefined>;

// Catalogue reutilisable : /videos (tous types) et rubriques dediees (type fixe). Filtres = metadonnees reellement disponibles.
export default async function CatalogPage({ lang, dict: d, path, title, intro, fixedType, notice, sp }: {
  lang: Locale; dict: Dict; path: string; title: string; intro: string; fixedType?: string; notice?: string; sp: SearchParams;
}) {
  const type = fixedType ?? (TYPES.includes(sp.type ?? "") ? sp.type : undefined);
  const sort = (SORTS as readonly string[]).includes(sp.sort ?? "") ? sp.sort : undefined;
  const offset = Math.max(0, Number(sp.offset) || 0);
  const [page, cats] = await Promise.all([
    listContents(lang, { q: sp.q, type, category: sp.category, speaker: sp.speaker, sort, limit: LIMIT, offset }),
    getCategories(lang),
  ]);
  const href = (o: number, over: SearchParams = {}) => {
    const qs = new URLSearchParams();
    const merged: SearchParams = { q: sp.q, category: sp.category, speaker: sp.speaker, sort, ...(fixedType ? {} : { type }), ...over };
    for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
    if (o) qs.set("offset", String(o));
    return `/${lang}${path}${qs.size ? `?${qs}` : ""}`;
  };
  const filtered = Boolean(sp.q || sp.category || sp.speaker || sort);
  return (
    <>
      <section className="page-hero dark">
        <div className="container">
          <p className="eyebrow">Talk The Talk</p>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </section>
      <div className="container catalog">
        {notice && <p className="notice">{notice}</p>}
        {!fixedType && (
          <nav className="chips" aria-label={d.videos.allTypes} style={{ marginBottom: 18 }}>
            <Link className="chip" href={`/${lang}${path}`} aria-current={!type ? "true" : undefined}>{d.videos.allTypes}</Link>
            {TYPES.map((t) => <Link key={t} className="chip" href={`/${lang}${path}?type=${t}`} aria-current={type === t ? "true" : undefined}>{(d.types as Record<string, string>)[t]}</Link>)}
          </nav>
        )}
        <form className="filters" role="search" method="get">
          {!fixedType && type && <input type="hidden" name="type" value={type} />}
          {sp.speaker && <input type="hidden" name="speaker" value={sp.speaker} />}
          <input type="search" name="q" defaultValue={sp.q} maxLength={100} placeholder={d.videos.searchPlaceholder} aria-label={d.videos.searchPlaceholder} />
          {cats && cats.length > 0 && (
            <select name="category" defaultValue={sp.category ?? ""} aria-label={d.videos.allCategories}>
              <option value="">{d.videos.allCategories}</option>
              {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          )}
          <select name="sort" defaultValue={sort ?? ""} aria-label={d.videos.sortLabel}>
            <option value="">{d.videos.sortRecent}</option>
            <option value="featured">{d.videos.sortFeatured}</option>
            <option value="oldest">{d.videos.sortOldest}</option>
          </select>
          <button className="btn" type="submit">{d.videos.filter}</button>
          {filtered && <Link className="btn ghost" href={`/${lang}${path}${!fixedType && type ? `?type=${type}` : ""}`}>{d.videos.reset}</Link>}
        </form>
        {page === null ? <p className="empty" role="status">{d.videos.unavailable}</p>
          : page.items.length === 0 ? <p className="empty" role="status">{d.videos.empty}</p>
          : (<>
              <p className="meta" style={{ marginBottom: 16 }}>{page.total} {d.videos.results}</p>
              <div className="cards">{page.items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} />)}</div>
              <div className="pager">
                {offset > 0 ? <Link className="btn ghost" href={href(Math.max(0, offset - LIMIT))}>← {d.videos.previous}</Link> : <span />}
                {offset + LIMIT < page.total ? <Link className="btn ghost" href={href(offset + LIMIT)}>{d.videos.next} →</Link> : <span />}
              </div>
            </>)}
      </div>
    </>
  );
}
