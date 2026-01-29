"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const THEME_COOKIE = "ilms_theme";

export async function setThemeAction(formData: FormData) {
  const theme = String(formData.get("theme") ?? "").trim();
  if (theme !== "oled" && theme !== "dim") {
    redirect("/app/settings");
  }

  const cookieStore = await cookies();
  cookieStore.set(THEME_COOKIE, theme, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    // 1 year
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect("/app/settings");
}


