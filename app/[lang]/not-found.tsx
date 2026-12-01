"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, getDict, isLocale } from "@/lib/i18n";

export default function NotFound() {
  const p = useParams<{ lang?: string }>();
  const lang = p?.lang && isLocale(p.lang) ? p.lang : DEFAULT_LOCALE;
  const e = getDict(lang).errors;
  return (
    <div className="container detail">
      <h1>{e.notFoundTitle}</h1>
      <p>{e.notFoundText}</p>
      <Link href={`/${lang}`} className="btn">{e.backHome}</Link>
    </div>
  );
}
