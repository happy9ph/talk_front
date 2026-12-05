"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import ContentCard from "@/components/content/ContentCard";
import Icon from "@/components/ui/Icon";
import Pagination from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import type { Locale, SearchDict } from "@/lib/i18n";
import { countByType, filterContents, queryContents } from "@/lib/services/query";
import { CONTENT_TYPES, type Category, type Content, type ContentType, type Speaker } from "@/lib/types/content";
import { fmt } from "@/lib/utils/text";

// Recherche globale cote client sur les donnees disponibles. Le moteur sera remplace par l'endpoint /search du backend.
export default function SearchView({ lang, dict, items, categories, speakers }: { lang: Locale; dict: SearchDict; items: Content[]; categories: Category[]; speakers: Speaker[] }) {
  const s = dict.search;
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const urlQ = sp.get("q") ?? "";
  const typeParam = sp.get("type");
  const type = CONTENT_TYPES.includes(typeParam as ContentType) ? (typeParam as ContentType) : undefined;
  const catParam = sp.get("category") ?? undefined;
  const category = categories.some((c) => c.slug === catParam) ? catParam : undefined;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const [q, setQ] = useState(urlQ);
  useEffect(() => setQ(urlQ), [urlQ]);

  const set = (patch: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === "" || (k === "page" && v === 1)) next.delete(k);
      else next.set(k, String(v));
    }
    if (!("page" in patch)) next.delete("page");
    const qs = next.toString();
    startTransition(() => router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false }));
  };
  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => set({ q: q.trim() || undefined }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const catName = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c.name])), [categories]);
  const spkName = useMemo(() => Object.fromEntries(speakers.map((x) => [x.slug, x.name])), [speakers]);
  const extra = (c: Content) => [...c.categories.map((k) => catName[k] ?? ""), c.speaker ? spkName[c.speaker] ?? "" : ""];
  const active = Boolean(urlQ.trim() || category);
  const matched = useMemo(() => (active ? filterContents(items, { q: urlQ, category }, extra) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, urlQ, category, active]);
  const counts = countByType(matched);
  const res = queryContents(matched, { type, page, pageSize: 10 }, lang);
  const total = matched.length;

  return (
    <div className="search-view">
      <form className="search-hero-form" role="search" onSubmit={(e) => { e.preventDefault(); set({ q: q.trim() || undefined }); }}>
        <label htmlFor="search-q" className="sr-only">{s.title}</label>
        <Icon name="search" size={22} className="sf-icon" />
        <input id="search-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.placeholder} maxLength={100} autoFocus={!urlQ} />
        <button type="submit" className="btn">{s.submit}</button>
      </form>

      <div className="chips" role="group" aria-label={dict.catalog.category}>
        {categories.map((c) => (
          <button key={c.slug} type="button" className="chip" aria-pressed={category === c.slug} onClick={() => set({ category: category === c.slug ? undefined : c.slug })}>{c.name}</button>
        ))}
      </div>

      {!active ? (
        <p className="search-prompt">{s.prompt}</p>
      ) : total === 0 ? (
        <EmptyState title={fmt(s.noResults, { q: urlQ || (category ? catName[category] : "") })} hint={s.noResultsHint}
          action={<Link className="btn ghost sm" href={`/${lang}/videos`}>{dict.nav.videos}</Link>} />
      ) : (
        <>
          <p className="results-count" role="status" aria-live="polite">
            {isPending ? dict.catalog.updating : fmt(total === 1 ? s.resultsForOne : s.resultsFor, { count: total, q: urlQ || (category ? catName[category] : "") })}
          </p>
          <div className="type-tabs" role="group" aria-label={dict.catalog.type}>
            <button type="button" aria-pressed={!type} onClick={() => set({ type: undefined })}>{s.all} <span>{total}</span></button>
            {CONTENT_TYPES.filter((t) => counts[t]).map((t) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => set({ type: t })}>{dict.types[t]} <span>{counts[t]}</span></button>
            ))}
          </div>
          <div className={`rows${isPending ? " is-pending" : ""}`}>
            {res.items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={dict} variant="row" speakerName={c.speaker ? spkName[c.speaker] : undefined} />)}
          </div>
          <Pagination page={res.pagination.page} totalPages={res.pagination.totalPages} onChange={(p) => set({ page: p })}
            labels={{ previous: dict.catalog.previous, next: dict.catalog.next, page: dict.catalog.page, nav: dict.a11y.pagination }} />
        </>
      )}
    </div>
  );
}
