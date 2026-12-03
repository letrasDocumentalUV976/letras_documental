import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/constants/session";
import { verifySessionCookie } from "@/services/auth/session";

const PUBLIC_PREFIXES = ["/login", "/library", "/videos", "/activate-account"];

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPublicRoute = PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const cookieValue = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  // Solo se consulta a Firebase cuando hay cookie y la decisión depende de ella.
  const needsCheck = Boolean(cookieValue) && (!isPublicRoute || pathname === "/login");
  const hasSession = needsCheck
    ? Boolean(await verifySessionCookie(cookieValue))
    : false;

  let response: NextResponse;
  if (pathname === "/login" && hasSession) {
    response = NextResponse.redirect(new URL("/", req.url));
  } else if (!isPublicRoute && !hasSession) {
    response = NextResponse.redirect(new URL("/library", req.url));
  } else {
    response = NextResponse.next();
  }

  // Cookie vencida, revocada o falsa: se elimina para no arrastrarla.
  if (needsCheck && !hasSession) {
    response.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
