import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { 
  Card, 
  CardContent, 
  CardHeader,
  CardTitle,
  DataRow,
  Stat,
  MiniStat,
  StatusBadge, 
  SeverityBadge,
  CountBadge,
  VideoCard,
  EmptyState,
  PageHeader,
  SectionHeader,
  MachineAvatar,
  getYouTubeId,
  formatRelativeTime,
} from '@/components/ui'

export default async function Dashboard() {
  const session = await auth()
  if (!session) redirect("/login")

  // Parallel data fetch
  const [machines, problems, solutionCount, latestVideos] = await Promise.all([
    prisma.machine.findMany({
      where: { companyId: session.user.companyId },
      include: {
        problems: {
          where: { status: { not: "resolved" } },
          select: { severity: true }
        }
      }
    }),
    prisma.problem.findMany({
      where: { machine: { companyId: session.user.companyId } },
      include: {
        machine: true,
        _count: { select: { solutions: true } }
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.solution.count({
      where: { problem: { machine: { companyId: session.user.companyId } } }
    }),
    prisma.solution.findMany({
      where: {
        problem: { machine: { companyId: session.user.companyId } },
        videoUrl: { not: null }
      },
      include: { problem: { include: { machine: true } } },
      orderBy: { createdAt: "desc" },
      take: 4
    })
  ])

  const openProblems = problems.filter(p => p.status !== "resolved")
  const criticalCount = openProblems.filter(p => p.severity === "critical").length
  const operationalCount = machines.filter(m => m.status === "operational").length
  
  const machinesWithIssues = machines
    .map(m => ({
      ...m,
      criticalCount: m.problems.filter(p => p.severity === "critical").length,
      highCount: m.problems.filter(p => p.severity === "high").length,
      totalOpen: m.problems.length
    }))
    .filter(m => m.totalOpen > 0)
    .sort((a, b) => (b.criticalCount * 10 + b.highCount) - (a.criticalCount * 10 + a.highCount))
    .slice(0, 4)

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100">
            Welcome back, {session.user.name?.split(' ')[0]}
          </h1>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </div>
        
        {session.user.role === "ADMIN" && (
          <div className="flex items-center gap-2">
            <Link href="/app/admin/problems" className="px-3 py-1.5 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded transition-colors">
              + Problem
            </Link>
            <Link href="/app/admin/solutions" className="px-3 py-1.5 text-[11px] font-medium text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors">
              + Solution
            </Link>
          </div>
        )}
      </div>

      {/* Critical Alert */}
      {criticalCount > 0 && (
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-red-500/30 bg-red-500/10">
          <div className="w-8 h-8 rounded-md bg-red-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-red-400 animate-pulse" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <div className="flex-1">
            <span className="text-[13px] font-medium text-red-400">{criticalCount} critical issue{criticalCount !== 1 ? 's' : ''}</span>
            <span className="text-[11px] text-red-400/60 ml-2">require immediate attention</span>
          </div>
          <Link href="/app/machines" className="text-[11px] font-medium text-red-400 hover:text-red-300 transition-colors">
            View →
          </Link>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat
          label="Machines"
          value={machines.length}
          change={{ value: `${operationalCount} online`, positive: true }}
          variant="sky"
          href="/app/machines"
          compact
          icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" /></svg>}
        />
        <Stat
          label="Open Issues"
          value={openProblems.length}
          change={criticalCount > 0 ? { value: `${criticalCount} crit`, positive: false } : undefined}
          variant={criticalCount > 0 ? 'red' : 'amber'}
          compact
          icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>}
        />
        <Stat
          label="Resolved"
          value={problems.length - openProblems.length}
          variant="emerald"
          compact
          icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <Stat
          label="Solutions"
          value={solutionCount}
          variant="indigo"
          href="/app/videos"
          compact
          icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>}
        />
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Problems List */}
        <div className="lg:col-span-2 space-y-3">
          <SectionHeader 
            title="Recent Problems" 
            count={problems.length}
            action={{ label: "View all", href: "/app/machines" }}
          />
          
          {problems.length === 0 ? (
            <EmptyState
              variant="success"
              title="All systems operational"
              description="No issues reported"
              icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>}
            />
          ) : (
            <Card>
              {problems.slice(0, 6).map((problem) => (
                <DataRow key={problem.id} href={`/app/problems/${problem.id}`}>
                  <StatusBadge status={problem.status} />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-zinc-200 group-hover:text-white truncate">
                        {problem.title}
                      </span>
                      <SeverityBadge severity={problem.severity} />
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-500">
                      <span>{problem.machine.name}</span>
                      <span>•</span>
                      <span>{formatRelativeTime(problem.createdAt)}</span>
                    </div>
                  </div>
                  
                  {problem._count.solutions > 0 ? (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                      {problem._count.solutions}
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-600">—</span>
                  )}
                </DataRow>
              ))}
            </Card>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Machines needing attention */}
          <div className="space-y-3">
            <SectionHeader title="Attention Required" count={machinesWithIssues.length} />
            
            {machinesWithIssues.length === 0 ? (
              <Card padding="md">
                <div className="flex items-center gap-2 text-[12px] text-zinc-500">
                  <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  All machines running normally
                </div>
              </Card>
            ) : (
              <Card>
                {machinesWithIssues.map((machine) => (
                  <DataRow key={machine.id} href={`/app/machines/${machine.id}`}>
                    <MachineAvatar src={machine.imageUrl} name={machine.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] font-medium text-zinc-200 truncate block">{machine.name}</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        {machine.criticalCount > 0 && <CountBadge count={machine.criticalCount} variant="danger" />}
                        {machine.highCount > 0 && <CountBadge count={machine.highCount} />}
                        <span className="text-[10px] text-zinc-500 ml-1">{machine.totalOpen} issues</span>
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </DataRow>
                ))}
              </Card>
            )}
          </div>

          {/* Training Videos */}
          {latestVideos.length > 0 && (
            <div className="space-y-3">
              <SectionHeader 
                title="Training" 
                count={latestVideos.length}
                action={{ label: "Library", href: "/app/videos" }}
              />
              
              <div className="space-y-2">
                {latestVideos.slice(0, 3).map((video) => (
                  <VideoCard
                    key={video.id}
                    videoUrl={video.videoUrl}
                    title={video.title}
                    subtitle={video.problem.machine.name}
                    href={`/app/problems/${video.problemId}`}
                    layout="horizontal"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
