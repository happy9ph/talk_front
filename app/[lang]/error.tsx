"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ErrorState } from "@/components/ui/States";
import { getDict, localeFromPath } from "@/lib/i18n";

export default function ErrorBoundary({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = localeFromPath(usePathname() ?? "");
  const e = getDict(lang).errors;
  return (
    <div className="container page-body">
      <ErrorState title={e.title} text={e.text} action={
        <div className="state-actions">
          <button type="button" className="btn" onClick={() => reset()}>{e.retry}</button>
          <Link className="btn ghost" href={`/${lang}`}>{e.home}</Link>
        </div>
      } />
    </div>
  );
}
