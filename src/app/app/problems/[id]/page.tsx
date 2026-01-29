import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import Comments from "@/components/Comments"
import VoteButtons from "@/components/VoteButtons"
import MarkComplete from "@/components/MarkComplete"
import {
  Card,
  SectionHeader,
  StatusBadge,
  SeverityBadge,
  MachineAvatar,
  EmptyState,
  VideoThumbnail,
  getYouTubeId,
  formatRelativeTime,
} from '@/components/ui'

export default async function ProblemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect("/login")

  const { id } = await params

  const problem = await prisma.problem.findUnique({
    where: { id },
    include: {
      machine: true,
      solutions: { include: { createdBy: true }, orderBy: { createdAt: "desc" } }
    }
  })

  if (!problem || problem.machine.companyId !== session.user.companyId) notFound()

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[12px] text-zinc-500">
        <Link href="/app/machines" className="hover:text-zinc-300 transition-colors">Machines</Link>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
        <Link href={`/app/machines/${problem.machineId}`} className="hover:text-zinc-300 transition-colors">{problem.machine.name}</Link>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
        <span className="text-zinc-300 truncate max-w-[200px]">{problem.title}</span>
      </nav>

      {/* Header */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-start gap-3">
            {/* Status Icon */}
            <div className={`w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0 ${
              problem.status === 'resolved' ? 'bg-emerald-500/10' :
              problem.severity === 'critical' ? 'bg-red-500/10' :
              problem.severity === 'high' ? 'bg-orange-500/10' : 'bg-amber-500/10'
            }`}>
              {problem.status === 'resolved' ? (
                <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              ) : (
                <svg className={`w-5 h-5 ${problem.severity === 'critical' ? 'text-red-400' : problem.severity === 'high' ? 'text-orange-400' : 'text-amber-400'}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
              )}
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-100">{problem.title}</h1>
              <div className="flex items-center gap-2 mt-1">
                <SeverityBadge severity={problem.severity} />
                <StatusBadge status={problem.status} showLabel size="md" />
              </div>
            </div>
          </div>

          <Card padding="md">
            <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-2">Description</div>
            <p className="text-[13px] text-zinc-300 leading-relaxed whitespace-pre-wrap">{problem.description}</p>
            {problem.imageUrl && (
              <img src={problem.imageUrl} alt="Problem evidence" className="mt-3 rounded-md border border-zinc-900 max-h-48 object-cover" />
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-3">
          {/* Machine */}
          <Card padding="md">
            <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-2">Machine</div>
            <Link href={`/app/machines/${problem.machineId}`} className="flex items-center gap-2.5 group">
              <MachineAvatar src={problem.machine.imageUrl} name={problem.machine.name} size="md" />
              <div>
                <div className="text-[13px] font-medium text-zinc-200 group-hover:text-sky-400 transition-colors">{problem.machine.name}</div>
                {problem.machine.location && <div className="text-[11px] text-zinc-500">{problem.machine.location}</div>}
              </div>
            </Link>
          </Card>

          {/* Details */}
          <Card padding="md">
            <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-2">Details</div>
            <dl className="space-y-2 text-[12px]">
              <div className="flex justify-between"><dt className="text-zinc-500">Reported</dt><dd className="text-zinc-300">{formatRelativeTime(problem.createdAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Updated</dt><dd className="text-zinc-300">{formatRelativeTime(problem.updatedAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Solutions</dt><dd className={problem.solutions.length > 0 ? 'text-emerald-400' : 'text-zinc-500'}>{problem.solutions.length}</dd></div>
            </dl>
          </Card>

          {/* Admin */}
          {session.user.role === "ADMIN" && (
            <Card padding="md">
              <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-2">Admin</div>
              <div className="flex flex-col gap-2">
                <Link href={`/app/admin/problems?edit=${problem.id}`} className="px-3 py-1.5 text-center text-[12px] text-zinc-300 border border-zinc-700 rounded hover:bg-zinc-800 transition-colors">Edit Problem</Link>
                <Link href={`/app/admin/solutions?problemId=${problem.id}`} className="px-3 py-1.5 text-center text-[12px] text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors">+ Add Solution</Link>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Solutions */}
      <div className="space-y-3">
        <SectionHeader title="Solutions" count={problem.solutions.length} />

        {problem.solutions.length === 0 ? (
          <EmptyState
            title="No solutions yet"
            description="This problem doesn't have any documented solutions."
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>}
            action={session.user.role === "ADMIN" ? { label: "Add Solution", href: `/app/admin/solutions?problemId=${problem.id}` } : undefined}
          />
        ) : (
          <div className="space-y-3">
            {problem.solutions.map((solution, index) => {
              const videoId = solution.videoUrl ? getYouTubeId(solution.videoUrl) : null
              const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : solution.videoUrl
              
              return (
                <div key={solution.id} className="rounded-lg border border-zinc-900 bg-black overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="w-6 h-6 rounded bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold text-[11px]">{index + 1}</div>
                      <h3 className="text-[14px] font-semibold text-zinc-100">{solution.title}</h3>
                    </div>
                    
                    {/* Formatted description */}
                    <div className="text-[13px] text-zinc-300 space-y-2">
                      {solution.description.split('\n').map((line, i) => {
                        if (line.startsWith('## ')) return <h4 key={i} className="text-[13px] font-semibold text-zinc-200 mt-3">{line.slice(3)}</h4>
                        if (line.startsWith('- ') || line.match(/^\d+\./)) return <p key={i} className="ml-4 text-zinc-400">• {line.replace(/^[-\d.]+\s*/, '')}</p>
                        if (line.startsWith('|')) return null
                        if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="font-semibold text-zinc-200 mt-2">{line.slice(2, -2)}</p>
                        if (line.trim() === '') return <div key={i} className="h-1" />
                        return <p key={i}>{line}</p>
                      })}
                    </div>
                  </div>

                  {/* Video */}
                  {embedUrl && (
                    <div className="border-t border-zinc-900 p-3 bg-zinc-950">
                      <div className="aspect-video rounded-md overflow-hidden bg-black">
                        <iframe src={embedUrl} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                      </div>
                    </div>
                  )}
                  
                  {/* Actions */}
                  <div className="px-4 py-3 border-t border-zinc-900 bg-zinc-950">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <VoteButtons solutionId={solution.id} userId={session.user.id} />
                        <MarkComplete solutionId={solution.id} />
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                        <span>{solution.createdBy.name}</span>
                        <span>{formatRelativeTime(solution.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Comments */}
                  <div className="p-4 border-t border-zinc-900">
                    <Comments solutionId={solution.id} currentUserId={session.user.id} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
