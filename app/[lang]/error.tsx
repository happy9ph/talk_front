"use client";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, getDict, isLocale } from "@/lib/i18n";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const p = useParams<{ lang?: string }>();
  const lang = p?.lang && isLocale(p.lang) ? p.lang : DEFAULT_LOCALE;
  const e = getDict(lang).errors;
  return (
    <div className="container detail" role="alert">
      <h1>{e.errorTitle}</h1>
      <p>{e.errorText}</p>
      <button type="button" className="btn" onClick={reset}>{e.retry}</button>
    </div>
  );
}
