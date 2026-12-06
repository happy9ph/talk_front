import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_LOCALE, LANG_COOKIE, LOCALES } from "@/lib/i18n";
import { negotiateLocale } from "@/lib/locale-negotiation";

// Redirige les chemins sans langue (/, /videos...) vers /{langue}/...
// Priorite : cookie ttt_lang > Accept-Language (coefficients q respectes) > NEXT_PUBLIC_DEFAULT_LOCALE.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const lang = negotiateLocale(
    { cookie: req.cookies.get(LANG_COOKIE)?.value, acceptLanguage: req.headers.get("accept-language") },
    { supported: LOCALES, fallback: DEFAULT_LOCALE },
  );
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.redirect(url);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = { matcher: ["/((?!_next|api|apple-icon|.*\\..*).*)"] };
