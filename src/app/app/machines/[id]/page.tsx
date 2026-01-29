import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import {
  Card,
  DataRow,
  SectionHeader,
  StatusBadge,
  SeverityBadge,
  CountBadge,
  EmptyState,
  formatRelativeTime,
} from '@/components/ui'

export default async function MachineDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect("/login")

  const { id } = await params

  const machine = await prisma.machine.findUnique({
    where: { id },
    include: {
      problems: {
        include: { _count: { select: { solutions: true } } },
        orderBy: [{ status: "asc" }, { severity: "asc" }, { createdAt: "desc" }]
      }
    }
  })

  if (!machine || machine.companyId !== session.user.companyId) notFound()

  const openProblems = machine.problems.filter(p => p.status !== "resolved")
  const resolvedProblems = machine.problems.filter(p => p.status === "resolved")
  const criticalCount = openProblems.filter(p => p.severity === "critical").length

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[12px] text-zinc-500">
        <Link href="/app/machines" className="hover:text-zinc-300 transition-colors duration-75">Machines</Link>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
        <span className="text-zinc-300">{machine.name}</span>
      </nav>

      {/* Hero */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Image */}
        <div className="lg:col-span-1">
          <div className="rounded-lg border border-zinc-900 overflow-hidden bg-black">
            {machine.imageUrl ? (
              <img src={machine.imageUrl} alt={machine.name} className="w-full h-48 lg:h-56 object-cover" />
            ) : (
              <div className="w-full h-48 lg:h-56 flex items-center justify-center bg-zinc-950">
                <svg className="w-16 h-16 text-zinc-800" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl font-bold text-zinc-100">{machine.name}</h1>
                <StatusBadge status={machine.status} showLabel size="md" />
              </div>
              {machine.manufacturer && (
                <p className="text-[12px] text-zinc-500">{machine.manufacturer} • {machine.model}</p>
              )}
            </div>
            {session.user.role === "ADMIN" && (
              <Link href={`/app/admin/machines?edit=${machine.id}`} className="px-3 py-1.5 text-[11px] text-zinc-400 border border-zinc-900 rounded hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75">
                Edit
              </Link>
            )}
          </div>

          <p className="text-[13px] text-zinc-400 leading-relaxed">{machine.description}</p>

          {/* Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-md bg-zinc-950 p-3">
              <div className="text-[9px] text-zinc-600 uppercase tracking-wider mb-0.5">Location</div>
              <div className="text-[12px] text-zinc-200 font-medium">{machine.location || "—"}</div>
            </div>
            <div className="rounded-md bg-zinc-950 p-3">
              <div className="text-[9px] text-zinc-600 uppercase tracking-wider mb-0.5">Serial</div>
              <div className="text-[12px] text-zinc-200 font-medium font-mono">{machine.serialNumber || "—"}</div>
            </div>
            <div className="rounded-md bg-zinc-950 p-3">
              <div className="text-[9px] text-zinc-600 uppercase tracking-wider mb-0.5">Open Issues</div>
              <div className={`text-[12px] font-medium ${openProblems.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {openProblems.length || 'None'}
              </div>
            </div>
            <div className="rounded-md bg-zinc-950 p-3">
              <div className="text-[9px] text-zinc-600 uppercase tracking-wider mb-0.5">Total</div>
              <div className="text-[12px] text-zinc-200 font-medium">{machine.problems.length} problems</div>
            </div>
          </div>

          {/* Critical Alert */}
          {criticalCount > 0 && (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-md border border-red-500/30 bg-red-500/10">
              <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <span className="text-[12px] font-medium text-red-400">{criticalCount} critical issue{criticalCount !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </div>

      {/* Problems */}
      <div className="space-y-3">
        <SectionHeader 
          title="Problems" 
          count={machine.problems.length}
          action={session.user.role === "ADMIN" ? { label: "+ Add", href: `/app/admin/problems?machineId=${machine.id}` } : undefined}
        />

        {machine.problems.length === 0 ? (
          <EmptyState
            variant="success"
            title="No problems documented"
            description="This machine has no known issues."
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>}
          />
        ) : (
          <Card>
            {machine.problems.map((problem) => (
              <DataRow key={problem.id} href={`/app/problems/${problem.id}`}>
                {/* Severity line */}
                <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${
                  problem.severity === 'critical' ? 'bg-red-500' :
                  problem.severity === 'high' ? 'bg-orange-500' :
                  problem.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                }`} />
                
                <StatusBadge status={problem.status} />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-zinc-200 group-hover:text-white truncate">{problem.title}</span>
                    <SeverityBadge severity={problem.severity} />
                  </div>
                  <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">{problem.description}</p>
                </div>
                
                <div className="flex items-center gap-2 flex-shrink-0">
                  {problem._count.solutions > 0 ? (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                      {problem._count.solutions}
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-600">—</span>
                  )}
                  <span className="text-[10px] text-zinc-600">{formatRelativeTime(problem.createdAt)}</span>
                </div>
              </DataRow>
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}
