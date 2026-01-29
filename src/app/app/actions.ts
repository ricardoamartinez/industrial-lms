"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const AUTH_COOKIE = "ilms_auth";
const ORG_COOKIE = "ilms_org";
const OPENEDX_ACCESS_COOKIE = "ilms_openedx_access";
const OPENEDX_REFRESH_COOKIE = "ilms_openedx_refresh";
const OPENEDX_EXPIRES_AT_COOKIE = "ilms_openedx_expires_at";

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);
  cookieStore.delete(ORG_COOKIE);
  cookieStore.delete(OPENEDX_ACCESS_COOKIE);
  cookieStore.delete(OPENEDX_REFRESH_COOKIE);
  cookieStore.delete(OPENEDX_EXPIRES_AT_COOKIE);
  redirect("/login");
}


