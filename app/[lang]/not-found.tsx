"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { getDict, localeFromPath } from "@/lib/i18n";

// not-found ne recoit pas les parametres : la langue est deduite du chemin.
export default function NotFound() {
  const lang = localeFromPath(usePathname() ?? "");
  const e = getDict(lang).errors;
  return (
    <section className="not-found">
      <div className="container">
        <p className="nf-code" aria-hidden="true">404</p>
        <h1>{e.notFoundTitle}</h1>
        <p>{e.notFoundText}</p>
        <div className="state-actions">
          <Link href={`/${lang}`} className="btn">{e.home}</Link>
          <Link href={`/${lang}/search`} className="btn ghost"><Icon name="search" size={16} />{e.search}</Link>
        </div>
      </div>
    </section>
  );
}
