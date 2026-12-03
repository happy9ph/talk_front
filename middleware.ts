import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  // Langue : cookie du choix precedent, sinon Accept-Language, sinon langue par defaut (a valider)
  const cookie = req.cookies.get("ttt_lang")?.value;
  const accept = req.headers.get("accept-language")?.toLowerCase() ?? "";
  const fromHeader = LOCALES.find((l) => accept.includes(l));
  const lang = LOCALES.find((l) => l === cookie) ?? fromHeader ?? DEFAULT_LOCALE;
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
