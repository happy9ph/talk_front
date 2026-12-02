import Link from "next/link";
import ContentCard from "./ContentCard";
import { getCategories, listContents } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

const TYPES = ["video", "preaching", "teaching", "podcast", "bible_story", "testimony"];
const LIMIT = 24;

type Props = {
  lang: Locale; dict: Dict; basePath: string; sp: Record<string, string | undefined>;
  title: string; intro?: string;
  /** Type impose par la section : le filtre de type est alors masque. */
  fixedType?: string;
  /** Slug d'emission : ne liste que les contenus de cette emission. */
  show?: string;
  /** Recherche : n'interroge l'API que si un mot-cle est saisi. */
  requireQuery?: boolean;
};

export default async function ContentList({ lang, dict, basePath, sp, title, intro, fixedType, show, requireQuery }: Props) {
  const offset = Math.max(0, Number(sp.offset) || 0);
  const type = fixedType ?? sp.type;
  const skip = requireQuery && !sp.q;
  const [page, cats] = await Promise.all([
    skip ? Promise.resolve(null) : listContents(lang, { q: sp.q, type, category: sp.category, show, limit: LIMIT, offset }),
    getCategories(lang),
  ]);
  const link = (o: number) => {
    const qs = new URLSearchParams();
    for (const k of ["q", "type", "category"] as const) if (sp[k]) qs.set(k, sp[k]!);
    if (o) qs.set("offset", String(o));
    return `${basePath}${qs.size ? `?${qs}` : ""}`;
  };
  return (
    <div className="container detail">
      {title && <h1>{title}</h1>}
      {intro && <p className="meta">{intro}</p>}
      <form className="filters" role="search" method="get" action={basePath}>
        <input type="search" name="q" defaultValue={sp.q} maxLength={100} placeholder={dict.videos.searchPlaceholder} aria-label={dict.videos.searchPlaceholder} />
        {!fixedType && (
          <select name="type" defaultValue={sp.type ?? ""} aria-label={dict.videos.allTypes}>
            <option value="">{dict.videos.allTypes}</option>
            {TYPES.map((t) => <option key={t} value={t}>{(dict.types as Record<string, string>)[t]}</option>)}
          </select>
        )}
        {cats && cats.length > 0 && (
          <select name="category" defaultValue={sp.category ?? ""} aria-label={dict.videos.allCategories}>
            <option value="">{dict.videos.allCategories}</option>
            {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        )}
        <button className="btn" type="submit">{dict.videos.filter}</button>
      </form>
      {skip ? <p className="empty">{dict.search.prompt}</p>
        : page === null ? <p className="empty" role="status">{dict.videos.unavailable}</p>
        : page.items.length === 0 ? <p className="empty" role="status">{dict.videos.empty}</p>
        : (<>
            <p className="meta" role="status">{page.total} {dict.videos.results}{sp.q ? ` · ${dict.search.resultsFor} « ${sp.q} »` : ""}</p>
            <div className="cards">{page.items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={dict} />)}</div>
            <div className="pager">
              {offset > 0 ? <Link className="btn ghost" href={link(Math.max(0, offset - LIMIT))}>← {dict.videos.previous}</Link> : <span />}
              {offset + LIMIT < page.total ? <Link className="btn ghost" href={link(offset + LIMIT)}>{dict.videos.next} →</Link> : <span />}
            </div>
          </>)}
    </div>
  );
}
