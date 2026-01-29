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
  Badge,
  EmptyState,
  formatRelativeTime,
} from '@/components/ui'

export default async function MyTrainingPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const [progress, totalSolutions] = await Promise.all([
    prisma.trainingProgress.findMany({
      where: { userId: session.user.id },
      include: {
        solution: {
          include: {
            problem: { include: { machine: true } }
          }
        }
      },
      orderBy: { updatedAt: 'desc' }
    }),
    prisma.solution.count({
      where: { problem: { machine: { companyId: session.user.companyId } } }
    })
  ])

  const completed = progress.filter(p => p.status === 'completed')
  const inProgress = progress.filter(p => p.status === 'in_progress')
  const completionRate = totalSolutions > 0 ? Math.round((completed.length / totalSolutions) * 100) : 0

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Header */}
      <PageHeader
        title="My Progress"
        subtitle="Track your learning journey"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Completed" value={completed.length} variant="emerald" compact />
        <Stat label="In Progress" value={inProgress.length} variant="amber" compact />
        <Stat label="Available" value={totalSolutions} variant="sky" compact />
        <Stat label="Completion" value={`${completionRate}%`} variant="violet" compact />
      </div>

      {/* Progress Bar */}
      <Card padding="md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[12px] font-medium text-zinc-300">Overall Progress</span>
          <span className="text-[11px] text-zinc-500">{completed.length} / {totalSolutions}</span>
        </div>
        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 to-sky-500 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </Card>

      {/* Activity */}
      <div className="space-y-3">
        <SectionHeader title="Activity" count={progress.length} />
        
        {progress.length === 0 ? (
          <EmptyState
            title="Start Learning!"
            description="Visit machine problems and solutions to track progress."
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" /></svg>}
            action={{ label: "Browse Machines", href: "/app/machines" }}
          />
        ) : (
          <Card>
            {progress.map(p => (
              <DataRow key={p.id} href={`/app/problems/${p.solution.problemId}`}>
                <div className={`w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 ${
                  p.status === 'completed' ? 'bg-emerald-500/10' : 'bg-amber-500/10'
                }`}>
                  {p.status === 'completed' ? (
                    <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-zinc-200 truncate">{p.solution.title}</div>
                  <div className="text-[11px] text-zinc-500 truncate">
                    {p.solution.problem.machine.name} • {p.solution.problem.title}
                  </div>
                </div>
                
                <div className="text-right flex-shrink-0">
                  <Badge variant={p.status === 'completed' ? 'success' : 'warning'}>
                    {p.status === 'completed' ? 'Done' : 'In Progress'}
                  </Badge>
                  <div className="text-[10px] text-zinc-500 mt-1">
                    {formatRelativeTime(p.completedAt || p.updatedAt)}
                  </div>
                </div>
              </DataRow>
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}
