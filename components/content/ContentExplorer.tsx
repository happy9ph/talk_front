"use client";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import ContentCard, { type CardVariant } from "./ContentCard";
import Pagination from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import Icon from "@/components/ui/Icon";
import type { ExplorerDict, Locale } from "@/lib/i18n";
import { LOCALES, LOCALE_NAMES } from "@/lib/i18n";
import { queryContents } from "@/lib/services/query";
import { CONTENT_TYPES, SORTS, type Category, type Content, type ContentType, type SortKey, type Speaker } from "@/lib/types/content";
import { fmt } from "@/lib/utils/text";

export type ExplorerFilter = "type" | "category" | "language" | "speaker";

// Catalogue interactif : recherche locale, filtres, tri et pagination sur les contenus recus.
// L'etat est synchronise avec l'URL (?q=&category=&page=...) : partageable, conserve par le selecteur de langue et le bouton retour.
// Raccordement backend : la page pourra fournir les items depuis l'API ; la logique de requete reste celle de lib/services/query.
export default function ContentExplorer({ lang, dict, items, categories, speakers = [], filters, variant = "default", pageSize = 12, headingId }: {
  lang: Locale; dict: ExplorerDict; items: Content[]; categories: Category[]; speakers?: Speaker[];
  filters: ExplorerFilter[]; variant?: CardVariant; pageSize?: number; headingId?: string;
}) {
  const c = dict.catalog;
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);

  // Lecture et validation des parametres d'URL (toute valeur inconnue est ignoree).
  const types = useMemo(() => CONTENT_TYPES.filter((t) => items.some((i) => i.type === t)), [items]);
  const langs = useMemo(() => LOCALES.filter((l) => items.some((i) => i.language === l)), [items]);
  const usedCats = useMemo(() => categories.filter((k) => items.some((i) => i.categories.includes(k.slug))), [categories, items]);
  const usedSpeakers = useMemo(() => speakers.filter((s) => items.some((i) => i.speaker === s.slug)), [speakers, items]);
  const pick = <T extends string>(key: string, allowed: readonly T[]) => { const v = sp.get(key); return v && (allowed as readonly string[]).includes(v) ? (v as T) : undefined; };
  const state = {
    q: sp.get("q") ?? "",
    type: filters.includes("type") ? pick<ContentType>("type", types) : undefined,
    category: filters.includes("category") ? pick("category", usedCats.map((x) => x.slug)) : undefined,
    language: filters.includes("language") ? pick<Locale>("language", langs) : undefined,
    speaker: filters.includes("speaker") ? pick("speaker", usedSpeakers.map((x) => x.slug)) : undefined,
    sort: pick<SortKey>("sort", SORTS) ?? "recent",
    page: Math.max(1, Number(sp.get("page")) || 1),
  };

  const [q, setQ] = useState(state.q);
  useEffect(() => { setQ(state.q); }, [state.q]);

  const update = (patch: Record<string, string | number | undefined>, scroll = false) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === "" || (k === "sort" && v === "recent") || (k === "page" && v === 1)) next.delete(k);
      else next.set(k, String(v));
    }
    if (!("page" in patch)) next.delete("page");
    const qs = next.toString();
    startTransition(() => router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false }));
    if (scroll) topRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  // Recherche "au fil de la frappe" avec un court delai.
  useEffect(() => {
    if (q === state.q) return;
    const t = setTimeout(() => update({ q: q.trim() || undefined }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const catName = useMemo(() => Object.fromEntries(categories.map((k) => [k.slug, k.name])), [categories]);
  const speakerName = useMemo(() => Object.fromEntries(speakers.map((s) => [s.slug, s.name])), [speakers]);
  const result = useMemo(
    () => queryContents(items, { ...state, pageSize }, lang, (it) => [...it.categories.map((k) => catName[k] ?? ""), it.speaker ? speakerName[it.speaker] ?? "" : ""]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, state.q, state.type, state.category, state.language, state.speaker, state.sort, state.page, pageSize, lang, catName, speakerName],
  );
  const filtered = Boolean(state.q || state.type || state.category || state.language || state.speaker || state.sort !== "recent");
  const total = result.pagination.total;

  return (
    <div className="explorer" ref={topRef}>
      <form className="filters" role="search" aria-labelledby={headingId} onSubmit={(e) => { e.preventDefault(); update({ q: q.trim() || undefined }); }}>
        <div className="field grow">
          <label htmlFor={`${headingId}-q`} className="sr-only">{c.searchLabel}</label>
          <span className="field-icon"><Icon name="search" size={18} /></span>
          <input id={`${headingId}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.searchPlaceholder} maxLength={100} />
        </div>
        {filters.includes("type") && types.length > 1 && (
          <Select id={`${headingId}-type`} label={c.type} value={state.type ?? ""} onChange={(v) => update({ type: v || undefined })}
            options={[["", c.allTypes], ...types.map((t) => [t, dict.types[t]] as [string, string])]} />
        )}
        {filters.includes("category") && usedCats.length > 1 && (
          <Select id={`${headingId}-cat`} label={c.category} value={state.category ?? ""} onChange={(v) => update({ category: v || undefined })}
            options={[["", c.allCategories], ...usedCats.map((k) => [k.slug, k.name] as [string, string])]} />
        )}
        {filters.includes("speaker") && usedSpeakers.length > 1 && (
          <Select id={`${headingId}-spk`} label={c.speaker} value={state.speaker ?? ""} onChange={(v) => update({ speaker: v || undefined })}
            options={[["", c.allSpeakers], ...usedSpeakers.map((s) => [s.slug, s.name] as [string, string])]} />
        )}
        {filters.includes("language") && langs.length > 1 && (
          <Select id={`${headingId}-lang`} label={c.language} value={state.language ?? ""} onChange={(v) => update({ language: v || undefined })}
            options={[["", c.allLanguages], ...langs.map((l) => [l, LOCALE_NAMES[l]] as [string, string])]} />
        )}
        <Select id={`${headingId}-sort`} label={c.sort} value={state.sort} onChange={(v) => update({ sort: v })}
          options={[["recent", c.sortRecent], ["oldest", c.sortOldest], ["title", c.sortTitle], ["duration", c.sortDuration]]} />
      </form>

      <div className="results-bar">
        <p className="results-count" role="status" aria-live="polite">
          {isPending ? c.updating : total === 1 ? c.resultsOne : fmt(c.results, { count: total })}
        </p>
        {filtered && <button type="button" className="link-btn" onClick={() => { setQ(""); startTransition(() => router.replace(pathname, { scroll: false })); }}>{c.reset}</button>}
      </div>

      {total === 0 ? (
        <EmptyState title={c.empty} hint={c.emptyHint}
          action={filtered ? <button type="button" className="btn ghost sm" onClick={() => { setQ(""); startTransition(() => router.replace(pathname, { scroll: false })); }}>{c.reset}</button> : undefined} />
      ) : (
        <>
          {isPending && variant === "default" ? (
            // Pendant la mise a jour des filtres : squelettes a la place des anciennes cartes.
            <SkeletonCards count={Math.min(8, Math.max(4, result.items.length))} />
          ) : (
            <div className={`${variant === "row" ? "rows" : variant === "story" ? "stories" : "cards"}${isPending ? " is-pending" : ""}`}>
              {result.items.map((it) => <ContentCard key={it.id} c={it} lang={lang} dict={dict} variant={variant} speakerName={it.speaker ? speakerName[it.speaker] : undefined} />)}
            </div>
          )}
          <Pagination page={result.pagination.page} totalPages={result.pagination.totalPages} onChange={(p) => update({ page: p }, true)}
            labels={{ previous: c.previous, next: c.next, page: c.page, nav: dict.a11y.pagination }} />
        </>
      )}
    </div>
  );
}

function Select({ id, label, value, onChange, options }: { id: string; label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
