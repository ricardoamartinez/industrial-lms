import { NextResponse, type NextRequest } from "next/server";

const AUTH_COOKIE = "next-auth.session-token";
const SECURE_AUTH_COOKIE = "__Secure-next-auth.session-token";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check for NextAuth session cookie
  const hasAuth = Boolean(
    request.cookies.get(AUTH_COOKIE)?.value ||
    request.cookies.get(SECURE_AUTH_COOKIE)?.value
  );

  // Public routes
  if (pathname === "/" || pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Already signed in → redirect away from login/signup
  if ((pathname === "/login" || pathname === "/signup") && hasAuth) {
    const url = request.nextUrl.clone();
    url.pathname = "/app";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // App routes require auth
  if (pathname.startsWith("/app") && !hasAuth) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/login", "/signup"],
};
