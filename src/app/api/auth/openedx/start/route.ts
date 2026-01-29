import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import {
  getOpenEdxAuthMode,
  getOpenEdxBaseUrl,
  getOpenEdxOAuthConfig,
  ILMS_OAUTH_STATE_COOKIE,
} from "@/lib/openedx";

export async function GET(request: NextRequest) {
  // Only relevant when we're using Open edX auth.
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

  let baseUrl: string;
  let oauth: ReturnType<typeof getOpenEdxOAuthConfig>;
  try {
    baseUrl = getOpenEdxBaseUrl();
    oauth = getOpenEdxOAuthConfig();
  } catch {
    return NextResponse.redirect(new URL("/login?error=oauth_failed", origin));
  }

  const redirectUri = new URL("/api/auth/openedx/callback", origin).toString();
  const state = randomBytes(32).toString("hex");

  const cookieStore = await cookies();
  cookieStore.set(ILMS_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    // 10 minutes
    maxAge: 60 * 10,
  });

  const authorizeUrl = new URL("/oauth2/authorize", baseUrl);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("client_id", oauth.clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("scope", oauth.scope);
  authorizeUrl.searchParams.set("state", state);

  return NextResponse.redirect(authorizeUrl);
}


