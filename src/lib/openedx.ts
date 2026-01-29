import "server-only";

import { cookies } from "next/headers";

export type IlmsAuthMode = "demo" | "openedx";

export const ILMS_AUTH_COOKIE = "ilms_auth";
export const ILMS_ORG_COOKIE = "ilms_org";
export const ILMS_THEME_COOKIE = "ilms_theme";

export const ILMS_OPENEDX_ACCESS_TOKEN_COOKIE = "ilms_openedx_access";
export const ILMS_OPENEDX_REFRESH_TOKEN_COOKIE = "ilms_openedx_refresh";
export const ILMS_OPENEDX_EXPIRES_AT_COOKIE = "ilms_openedx_expires_at";
export const ILMS_OAUTH_STATE_COOKIE = "ilms_openedx_oauth_state";

export function getOpenEdxAuthMode(): IlmsAuthMode {
  return (process.env.ILMS_AUTH_MODE ?? "demo").toLowerCase() === "openedx"
    ? "openedx"
    : "demo";
}

export function getOpenEdxBaseUrl(): string {
  const baseUrl = process.env.ILMS_OPENEDX_BASE_URL?.trim();
  if (!baseUrl) {
    throw new Error("Missing ILMS_OPENEDX_BASE_URL (e.g. http://local.overhang.io).");
  }
  return baseUrl.replace(/\/+$/, "");
}

export type OpenEdxOAuthConfig = {
  clientId: string;
  clientSecret: string;
  scope: string;
};

export function getOpenEdxOAuthConfig(): OpenEdxOAuthConfig {
  const clientId = process.env.ILMS_OPENEDX_OAUTH_CLIENT_ID?.trim();
  const clientSecret = process.env.ILMS_OPENEDX_OAUTH_CLIENT_SECRET?.trim();
  const scope = (process.env.ILMS_OPENEDX_OAUTH_SCOPE ?? "read").trim();

  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing ILMS_OPENEDX_OAUTH_CLIENT_ID / ILMS_OPENEDX_OAUTH_CLIENT_SECRET. Create an OAuth2 Application in Open edX and set these env vars.",
    );
  }

  return { clientId, clientSecret, scope };
}

export type OpenEdxOAuthTokenResponse = {
  access_token: string;
  token_type?: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
};

export async function exchangeOpenEdxOAuthCodeForToken(params: {
  code: string;
  redirectUri: string;
}): Promise<OpenEdxOAuthTokenResponse> {
  const baseUrl = getOpenEdxBaseUrl();
  const oauth = getOpenEdxOAuthConfig();

  const tokenUrl = new URL("/oauth2/access_token", baseUrl);
  const body = new URLSearchParams();
  body.set("grant_type", "authorization_code");
  body.set("client_id", oauth.clientId);
  body.set("client_secret", oauth.clientSecret);
  body.set("code", params.code);
  body.set("redirect_uri", params.redirectUri);

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Open edX token exchange failed (${res.status}): ${text}`);
  }

  return (await res.json()) as OpenEdxOAuthTokenResponse;
}

export async function getOpenEdxAccessToken(): Promise<string | null> {
  // Optional: allow a long-lived token for local dev/testing.
  const envToken = process.env.ILMS_OPENEDX_ACCESS_TOKEN?.trim();
  if (envToken) return envToken;
  const cookieStore = await cookies();
  return cookieStore.get(ILMS_OPENEDX_ACCESS_TOKEN_COOKIE)?.value ?? null;
}

export async function openedxFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = await getOpenEdxAccessToken();
  if (!token) {
    throw new Error(
      "Not authenticated to Open edX. Either sign in (OAuth) or set ILMS_OPENEDX_ACCESS_TOKEN for local testing.",
    );
  }

  const url = new URL(path, getOpenEdxBaseUrl());
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Open edX request failed (${res.status}): ${body}`);
  }

  return (await res.json()) as T;
}


