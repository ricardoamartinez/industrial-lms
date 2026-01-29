import { NextResponse, type NextRequest } from "next/server";

function getRequestOrigin(request: NextRequest): string {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  if (host) return `${proto}://${host}`;
  return new URL(request.url).origin;
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim();
  const org = String(formData.get("org") ?? "").trim();

  if (!email) {
    return NextResponse.redirect(
      new URL("/login?error=missing_email", getRequestOrigin(request)),
    );
  }

  const res = NextResponse.redirect(
    new URL("/app/courses", getRequestOrigin(request)),
  );

  // Demo auth cookie (email). In Open edX mode, we use OAuth cookies instead.
  res.cookies.set("ilms_auth", email, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  if (org) {
    res.cookies.set("ilms_org", org, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }

  // Clear any stale Open edX tokens.
  res.cookies.delete("ilms_openedx_access");
  res.cookies.delete("ilms_openedx_refresh");
  res.cookies.delete("ilms_openedx_expires_at");

  return res;
}

export async function GET(request: NextRequest) {
  return NextResponse.redirect(new URL("/login", getRequestOrigin(request)));
}

