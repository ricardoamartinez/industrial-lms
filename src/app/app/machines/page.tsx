import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import {
  Card,
  DataRow,
  PageHeader,
  SectionHeader,
  Stat,
  StatusBadge,
  SeverityBadge,
  CountBadge,
  MachineAvatar,
  EmptyState,
} from '@/components/ui'

export default async function MachinesPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const machines = await prisma.machine.findMany({
    where: { companyId: session.user.companyId },
    include: {
      problems: {
        select: { severity: true, status: true }
      }
    },
    orderBy: { name: "asc" }
  })

  const operational = machines.filter(m => m.status === "operational")
  const maintenance = machines.filter(m => m.status === "maintenance")
  const offline = machines.filter(m => m.status === "offline")

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Header */}
      <PageHeader
        title="Machines"
        subtitle={`${machines.length} total • ${operational.length} operational`}
        actions={session.user.role === "ADMIN" ? [
          { label: "+ Add Machine", href: "/app/admin/machines", variant: "primary" }
        ] : undefined}
      />

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <Stat
          label="Operational"
          value={operational.length}
          variant="emerald"
          compact
          icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>}
        />
        <Stat
          label="Maintenance"
          value={maintenance.length}
          variant="amber"
          compact
          icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" /></svg>}
        />
        <Stat
          label="Offline"
          value={offline.length}
          variant="red"
          compact
          icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>}
        />
      </div>

      {machines.length === 0 ? (
        <EmptyState
          title="No machines yet"
          description="Get started by adding your first piece of equipment."
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" /></svg>}
          action={session.user.role === "ADMIN" ? { label: "Add Machine", href: "/app/admin/machines" } : undefined}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {machines.map((machine) => {
            const openProblems = machine.problems.filter(p => p.status !== "resolved")
            const criticalCount = openProblems.filter(p => p.severity === "critical").length
            const highCount = openProblems.filter(p => p.severity === "high").length
            const totalOpen = openProblems.length
            
            return (
              <Link
                key={machine.id}
                href={`/app/machines/${machine.id}`}
                className="group block rounded-lg border border-zinc-900 bg-black overflow-hidden hover:border-zinc-800 hover:bg-zinc-950 transition-colors duration-75"
              >
                {/* Image */}
                <div className="relative h-36 bg-zinc-950 overflow-hidden">
                  {machine.imageUrl ? (
                    <img
                      src={machine.imageUrl}
                      alt={machine.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-12 h-12 text-zinc-800" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
                      </svg>
                    </div>
                  )}
                  
                  {/* Status */}
                  <div className="absolute top-2 right-2">
                    <StatusBadge status={machine.status} showLabel size="md" />
                  </div>
                  
                  {/* Issue counts */}
                  {totalOpen > 0 && (
                    <div className="absolute bottom-2 left-2 flex gap-1">
                      {criticalCount > 0 && <CountBadge count={criticalCount} variant="danger" />}
                      {highCount > 0 && <CountBadge count={highCount} />}
                    </div>
                  )}
                </div>
                
                {/* Info */}
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-semibold text-zinc-100 group-hover:text-sky-400 transition-colors truncate">
                        {machine.name}
                      </h3>
                      {machine.manufacturer && (
                        <p className="text-[11px] text-zinc-500 truncate">{machine.manufacturer} {machine.model}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-900">
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                      <span className="truncate max-w-[80px]">{machine.location || "—"}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                      </svg>
                      <span>{totalOpen} issue{totalOpen !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
