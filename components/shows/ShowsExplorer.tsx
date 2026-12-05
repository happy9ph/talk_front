"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import ShowArt from "./ShowArt";

export type ShowItem = { slug: string; title: string; tagline: string; tone: number; image?: string; category: { slug: string; name: string } };
type T = { find: string; findLabel: string; all: string; tabsLabel: string; none: string; reset: string; kicker: string };

// Index des emissions : recherche, onglets par categorie, grille d'affiches portrait.
export default function ShowsExplorer({ lang, shows, t }: { lang: string; shows: ShowItem[]; t: T }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const cats = useMemo(() => [...new Map(shows.map((s) => [s.category.slug, s.category])).values()], [shows]);
  const norm = (x: string) => x.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const list = shows.filter((s) => (cat === "all" || s.category.slug === cat) && (!q.trim() || norm(`${s.title} ${s.tagline}`).includes(norm(q.trim()))));
  return (
    <div className="shows-explorer">
      <form className="shows-search" role="search" onSubmit={(e) => e.preventDefault()}>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.find} aria-label={t.findLabel} maxLength={80} />
        <Icon name="search" size={20} />
      </form>
      <div className="shows-tabs" role="group" aria-label={t.tabsLabel}>
        {[{ slug: "all", name: t.all }, ...cats].map((c) => (
          <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>{c.name}</button>
        ))}
      </div>
      {list.length ? (
        <ul className="poster-grid">
          {list.map((s) => (
            <li key={s.slug}>
              <Link href={`/${lang}/shows/${s.slug}`} className="poster">
                <ShowArt title={s.title} kicker={t.kicker} tone={s.tone} image={s.image} />
                <span className="poster-name">{s.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="state"><p className="state-title">{t.none}</p><button type="button" className="btn ghost sm" onClick={() => { setQ(""); setCat("all"); }}>{t.reset}</button></div>
      )}
    </div>
  );
}
