import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_LOCALE, LANG_COOKIE, LOCALES } from "@/lib/i18n";

// Redirige les chemins sans langue (/, /videos...) vers /{langue}/... :
// cookie du choix precedent, sinon Accept-Language, sinon langue par defaut (configurable via NEXT_PUBLIC_DEFAULT_LOCALE).
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const cookie = req.cookies.get(LANG_COOKIE)?.value;
  const accept = req.headers.get("accept-language")?.toLowerCase() ?? "";
  const fromHeader = accept.split(",").map((p) => p.trim().slice(0, 2)).find((p) => (LOCALES as readonly string[]).includes(p));
  const lang = LOCALES.find((l) => l === cookie) ?? LOCALES.find((l) => l === fromHeader) ?? DEFAULT_LOCALE;
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
