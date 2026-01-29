import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-400" />
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide text-zinc-100">
                Industrial LMS
              </div>
              <div className="text-xs text-zinc-400">
                OLED-first training delivery
              </div>
            </div>
          </div>
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm text-zinc-100 hover:bg-zinc-900"
            >
              Sign in
            </Link>
          </nav>
        </header>

        <main className="mt-14 grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">
              Turn expert know-how into onboarding that actually sticks.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-300">
              Record real procedures, structure them into learning modules, and
              track completion—built for industrial teams and niche workflows.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl bg-zinc-50 px-5 py-3 text-sm font-medium text-black hover:bg-white"
              >
                Open the app
              </Link>
              <Link
                href="/app/courses"
                className="inline-flex items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-sm font-medium text-zinc-100 hover:bg-zinc-900"
              >
                View demo courses
              </Link>
            </div>

            <dl className="mt-10 grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <dt className="text-sm font-medium text-zinc-100">
                  Video-first modules
                </dt>
                <dd className="mt-2 text-sm leading-6 text-zinc-400">
                  Capture experts on real machines. Add checklists, hazards, and
                  quick knowledge checks.
                </dd>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <dt className="text-sm font-medium text-zinc-100">
                  SCORM compatible
                </dt>
                <dd className="mt-2 text-sm leading-6 text-zinc-400">
                  Import vendor packages when needed—while keeping progress and
                  reporting in one place.
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-950 to-black p-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6">
              <div className="text-xs font-medium tracking-wide text-zinc-400">
                Demo preview
              </div>
              <div className="mt-2 text-lg font-semibold text-zinc-100">
                CNC Operator Onboarding
              </div>
              <div className="mt-1 text-sm text-zinc-400">
                6 lessons · 2 checklists · 1 SCORM module
              </div>
              <div className="mt-6 grid gap-3">
                {[
                  "Lockout/Tagout: safety baseline",
                  "Lathe setup: tool offsets",
                  "Quality check: first article inspection",
                ].map((t) => (
                  <div
                    key={t}
                    className="rounded-xl border border-zinc-800 bg-black/40 px-4 py-3 text-sm text-zinc-200"
                  >
                    {t}
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-zinc-500">
              This UI is a frontend shell designed to integrate with Open edX
              (accounts, courses, tracking) once Docker/WSL2 Tutor is installed.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
