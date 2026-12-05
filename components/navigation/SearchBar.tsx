"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/ui/Icon";

// Barre de recherche globale : envoie vers /[lang]/search?q=... (fonctionne aussi sans JavaScript via l'action du formulaire).
export default function SearchBar({ lang, placeholder, label, autoFocus, onDone, className = "" }: {
  lang: string; placeholder: string; label: string; autoFocus?: boolean; onDone?: () => void; className?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form className={`searchbox ${className}`} role="search" action={`/${lang}/search`} method="get"
      onSubmit={(e) => { e.preventDefault(); router.push(`/${lang}/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); onDone?.(); }}>
      <input type="search" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={label} maxLength={100} autoFocus={autoFocus} />
      <button type="submit" aria-label={label}><Icon name="search" size={18} strokeWidth={2.2} /></button>
    </form>
  );
}
