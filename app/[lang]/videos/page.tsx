import Link from "next/link";
import { notFound } from "next/navigation";
import ContentCard from "@/components/ContentCard";
import { getCategories, listContents } from "@/lib/api";
import { getDict, isLocale } from "@/lib/i18n";

const TYPES = ["video", "preaching", "teaching", "podcast", "bible_story", "testimony"];
const LIMIT = 24;

export default async function Videos({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const d = getDict(lang);
  const offset = Math.max(0, Number(sp.offset) || 0);
  const [page, cats] = await Promise.all([
    listContents(lang, { q: sp.q, type: sp.type, category: sp.category, limit: LIMIT, offset }),
    getCategories(lang),
  ]);
  const link = (o: number) => {
    const qs = new URLSearchParams();
    for (const k of ["q", "type", "category"] as const) if (sp[k]) qs.set(k, sp[k]!);
    if (o) qs.set("offset", String(o));
    return `/${lang}/videos${qs.size ? `?${qs}` : ""}`;
  };
  return (
    <div className="container detail">
      <h1>{d.videos.title}</h1>
      <form className="filters" role="search" method="get">
        <input type="search" name="q" defaultValue={sp.q} placeholder={d.videos.searchPlaceholder} aria-label={d.videos.searchPlaceholder} />
        <select name="type" defaultValue={sp.type ?? ""} aria-label={d.videos.allTypes}>
          <option value="">{d.videos.allTypes}</option>
          {TYPES.map((t) => <option key={t} value={t}>{(d.types as Record<string, string>)[t]}</option>)}
        </select>
        {cats && cats.length > 0 && (
          <select name="category" defaultValue={sp.category ?? ""} aria-label={d.videos.allCategories}>
            <option value="">{d.videos.allCategories}</option>
            {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        )}
        <button className="btn" type="submit">{d.videos.filter}</button>
      </form>
      {page === null ? <p className="empty">{d.videos.unavailable}</p>
        : page.items.length === 0 ? <p className="empty">{d.videos.empty}</p>
        : (<>
            <p className="meta">{page.total} {d.videos.results}</p>
            <div className="cards">{page.items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} />)}</div>
            <div className="pager">
              {offset > 0 ? <Link className="btn ghost" href={link(Math.max(0, offset - LIMIT))}>← {d.videos.previous}</Link> : <span />}
              {offset + LIMIT < page.total ? <Link className="btn ghost" href={link(offset + LIMIT)}>{d.videos.next} →</Link> : <span />}
            </div>
          </>)}
    </div>
  );
}
