import { cookies } from "next/headers";
import { setThemeAction } from "./actions";
import { PageHeader, Card, CardContent } from "@/components/ui";

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const email = cookieStore.get("ilms_auth")?.value ?? "";
  const org = cookieStore.get("ilms_org")?.value ?? "";
  const theme = cookieStore.get("ilms_theme")?.value ?? "oled";
  const hasOpenEdxToken = Boolean(cookieStore.get("ilms_openedx_access")?.value);
  const openEdxBaseUrl = process.env.ILMS_OPENEDX_BASE_URL ?? "";
  const authMode =
    (process.env.ILMS_AUTH_MODE ?? "demo").toLowerCase() === "openedx"
      ? "openedx"
      : "demo";

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="Settings"
        subtitle={authMode === "openedx" ? "Open edX-backed learner UI (MVP)" : "Demo learner UI shell (mock data)"}
      />

      <div className="space-y-4">
        {/* Session */}
        <Card padding="md">
          <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-3">Session</div>
          <div className="grid gap-2 text-[13px]">
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Email:</span>
              <span className="font-medium text-zinc-200">{email || "—"}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Org:</span>
              <span className="font-medium text-zinc-200">{org || "—"}</span>
            </div>
          </div>
        </Card>

        {/* Theme */}
        <Card padding="md">
          <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-3">Theme</div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[13px]">
              <span className="text-zinc-500">Current:</span>{" "}
              <span className="font-medium text-zinc-200">{theme}</span>
            </div>
            <form action={setThemeAction} className="flex items-center gap-2">
              <button
                type="submit"
                name="theme"
                value="oled"
                className="px-3 py-1.5 text-[11px] font-medium rounded-md border border-zinc-900 bg-black text-zinc-300 hover:bg-zinc-950 hover:text-white active:bg-zinc-900 transition-colors duration-75"
              >
                OLED black
              </button>
              <button
                type="submit"
                name="theme"
                value="dim"
                className="px-3 py-1.5 text-[11px] font-medium rounded-md border border-zinc-900 bg-black text-zinc-300 hover:bg-zinc-950 hover:text-white active:bg-zinc-900 transition-colors duration-75"
              >
                Dim
              </button>
            </form>
          </div>
          <p className="mt-3 text-[11px] text-zinc-500">
            OLED is true black (#000). Dim uses a dark gray background to reduce contrast.
          </p>
        </Card>

        {/* Open edX Integration */}
        <Card padding="md">
          <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-3">Open edX integration</div>
          <div className="space-y-3">
            <div className="grid gap-2 text-[13px]">
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">Auth mode:</span>
                <span className="font-medium text-zinc-200">{authMode}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">Base URL:</span>
                <span className="font-medium text-zinc-200">{openEdxBaseUrl || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">Access token:</span>
                <span className={`font-medium ${hasOpenEdxToken ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {hasOpenEdxToken ? "present" : "missing"}
                </span>
              </div>
            </div>

            <div className="rounded-md border border-zinc-900 bg-zinc-950 p-3">
              <div className="text-[11px] font-medium text-zinc-300 mb-2">Required env vars</div>
              <div className="grid gap-1 text-[10px] font-mono text-zinc-500">
                <div>ILMS_DATA_MODE=openedx</div>
                <div>ILMS_AUTH_MODE=openedx</div>
                <div>ILMS_OPENEDX_BASE_URL=http://local.overhang.io</div>
                <div>ILMS_OPENEDX_OAUTH_CLIENT_ID=…</div>
                <div>ILMS_OPENEDX_OAUTH_CLIENT_SECRET=…</div>
                <div className="mt-2 text-zinc-600">Optional: ILMS_EMBED_LMS=1</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
