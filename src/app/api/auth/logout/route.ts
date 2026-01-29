import { NextResponse, type NextRequest } from "next/server";

function getRequestOrigin(request: NextRequest): string {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  if (host) return `${proto}://${host}`;
  return new URL(request.url).origin;
}

export async function POST(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/login", getRequestOrigin(request)));

  res.cookies.delete("ilms_auth");
  res.cookies.delete("ilms_org");

  res.cookies.delete("ilms_openedx_access");
  res.cookies.delete("ilms_openedx_refresh");
  res.cookies.delete("ilms_openedx_expires_at");
  res.cookies.delete("ilms_openedx_oauth_state");

  return res;
}

export async function GET(request: NextRequest) {
  return NextResponse.redirect(new URL("/login", getRequestOrigin(request)));
}

