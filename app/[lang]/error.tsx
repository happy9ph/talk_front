"use client";
import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, getDict } from "@/lib/i18n";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const pathname = usePathname() ?? "";
  const lang = LOCALES.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`)) ?? DEFAULT_LOCALE;
  const e = getDict(lang).errors;
  return (
    <div className="container detail" role="alert">
      <h1>{e.title}</h1>
      <p className="prose">{e.text}</p>
      <button type="button" className="btn" onClick={() => reset()}>{e.retry}</button>
    </div>
  );
}
