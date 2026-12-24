import { NextResponse, type NextRequest } from "next/server";
import { LOCALES, matchLocale } from "@/lib/i18n";

/** Send locale-less URLs to the visitor's language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((c) => pathname === `/${c}` || pathname.startsWith(`/${c}/`))) return;
  const url = request.nextUrl.clone();
  url.pathname = `/${matchLocale(request.headers.get("accept-language"))}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|reference|models|posters|.*\\..*).*)"],
};
