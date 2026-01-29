import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import {
  exchangeOpenEdxOAuthCodeForToken,
  getOpenEdxAuthMode,
  ILMS_AUTH_COOKIE,
  ILMS_OAUTH_STATE_COOKIE,
  ILMS_OPENEDX_ACCESS_TOKEN_COOKIE,
  ILMS_OPENEDX_EXPIRES_AT_COOKIE,
  ILMS_OPENEDX_REFRESH_TOKEN_COOKIE,
} from "@/lib/openedx";

export async function GET(request: NextRequest) {
  if (getOpenEdxAuthMode() !== "openedx") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const origin = (() => {
    const host =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    const proto = request.headers.get("x-forwarded-proto") ?? "http";
    if (host) return `${proto}://${host}`;
    return new URL(request.url).origin;
  })();

  const cookieStore = await cookies();

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const expectedState = cookieStore.get(ILMS_OAUTH_STATE_COOKIE)?.value ?? null;

  // One-time use.
  cookieStore.delete(ILMS_OAUTH_STATE_COOKIE);

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=oauth_missing_code", origin));
  }
  if (!returnedState || !expectedState || returnedState !== expectedState) {
    return NextResponse.redirect(new URL("/login?error=oauth_state", origin));
  }

  try {
    const redirectUri = new URL(
      "/api/auth/openedx/callback",
      request.nextUrl.origin,
    ).toString();

    const token = await exchangeOpenEdxOAuthCodeForToken({
      code,
      redirectUri,
    });

    const nowSeconds = Math.floor(Date.now() / 1000);
    const expiresAt = nowSeconds + (token.expires_in ?? 0);

    cookieStore.set(ILMS_AUTH_COOKIE, "openedx", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    cookieStore.set(ILMS_OPENEDX_ACCESS_TOKEN_COOKIE, token.access_token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: token.expires_in ?? 60 * 60,
    });

    cookieStore.set(ILMS_OPENEDX_EXPIRES_AT_COOKIE, String(expiresAt), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: token.expires_in ?? 60 * 60,
    });

    if (token.refresh_token) {
      // Refresh tokens are typically longer-lived; we keep it for 30 days by default.
      cookieStore.set(ILMS_OPENEDX_REFRESH_TOKEN_COOKIE, token.refresh_token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return NextResponse.redirect(new URL("/app/courses", origin));
  } catch {
    // Keep the error intentionally generic: token exchange can fail for many reasons
    // (client misconfiguration, redirect mismatch, invalid code, etc).
    return NextResponse.redirect(new URL("/login?error=oauth_failed", origin));
  }
}


