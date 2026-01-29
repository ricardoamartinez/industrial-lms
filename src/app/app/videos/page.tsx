import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import {
  Card,
  PageHeader,
  SectionHeader,
  VideoCard,
  VideoThumbnail,
  EmptyState,
  Badge,
  MachineAvatar,
  getYouTubeId,
  formatRelativeTime,
} from '@/components/ui'

export default async function VideosPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const solutions = await prisma.solution.findMany({
    where: {
      problem: { machine: { companyId: session.user.companyId } },
      videoUrl: { not: null }
    },
    include: {
      problem: { include: { machine: true } },
      createdBy: true,
      _count: { select: { votes: true, comments: true } }
    },
    orderBy: { createdAt: "desc" }
  })

  // Group by machine
  const machineGroups = solutions.reduce((acc, solution) => {
    const machineId = solution.problem.machineId
    if (!acc[machineId]) {
      acc[machineId] = {
        machine: solution.problem.machine,
        videos: []
      }
    }
    acc[machineId].videos.push(solution)
    return acc
  }, {} as Record<string, { machine: typeof solutions[0]['problem']['machine'], videos: typeof solutions }>)

  const groupedArray = Object.values(machineGroups)

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Header */}
      <PageHeader
        title="Training Library"
        subtitle={`${solutions.length} video${solutions.length !== 1 ? 's' : ''} across ${groupedArray.length} machine${groupedArray.length !== 1 ? 's' : ''}`}
        actions={session.user.role === "ADMIN" ? [
          { label: "+ Add Video", href: "/app/admin/solutions", variant: "primary" }
        ] : undefined}
      />

      {solutions.length === 0 ? (
        <EmptyState
          title="No training videos yet"
          description="Training videos will appear here when solutions are added with video URLs."
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>}
          action={session.user.role === "ADMIN" ? { label: "Add Solution", href: "/app/admin/solutions" } : undefined}
        />
      ) : (
        <div className="space-y-6">
          {/* All Videos Grid */}
          <div className="space-y-3">
            <SectionHeader title="All Videos" count={solutions.length} />
            
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {solutions.map((solution) => (
                <Link
                  key={solution.id}
                  href={`/app/problems/${solution.problemId}`}
                  className="group block rounded-lg border border-zinc-900 bg-black overflow-hidden transition-all duration-75 hover:border-zinc-800 hover:bg-zinc-950"
                >
                  <VideoThumbnail
                    videoUrl={solution.videoUrl}
                    title={solution.title}
                    badge={solution.problem.machine.name.split(' ').slice(0, 2).join(' ')}
                    className="rounded-none"
                  />
                  
                  <div className="p-2.5">
                    <h3 className="text-[12px] font-medium text-zinc-200 group-hover:text-white transition-colors line-clamp-2 leading-snug">
                      {solution.title}
                    </h3>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-zinc-500 truncate">
                        {solution.problem.title}
                      </span>
                      <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                        {solution._count.votes > 0 && (
                          <span className="flex items-center gap-0.5">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.5c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23H5.904M14.25 9h2.25M5.904 18.75c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 01-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 10.203 4.167 9.75 5 9.75h1.053c.472 0 .745.556.5.96a8.958 8.958 0 00-1.302 4.665c0 1.194.232 2.333.654 3.375z" />
                            </svg>
                            {solution._count.votes}
                          </span>
                        )}
                        {solution._count.comments > 0 && (
                          <span className="flex items-center gap-0.5">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                            </svg>
                            {solution._count.comments}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* By Machine */}
          <div className="space-y-4">
            <SectionHeader title="By Machine" count={groupedArray.length} />
            
            {groupedArray.map(({ machine, videos }) => (
              <Card key={machine.id}>
                <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-900">
                  <MachineAvatar src={machine.imageUrl} name={machine.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <Link 
                      href={`/app/machines/${machine.id}`}
                      className="text-[13px] font-semibold text-zinc-200 hover:text-sky-400 transition-colors"
                    >
                      {machine.name}
                    </Link>
                    <p className="text-[10px] text-zinc-500">{videos.length} video{videos.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                
                <div className="p-3 grid gap-2 sm:grid-cols-2">
                  {videos.slice(0, 4).map((video) => (
                    <Link
                      key={video.id}
                      href={`/app/problems/${video.problemId}`}
                      className="flex gap-3 p-2 rounded-md hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75 group"
                    >
                      <VideoThumbnail
                        videoUrl={video.videoUrl}
                        title={video.title}
                        size="sm"
                        className="w-24 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0 py-0.5">
                        <h4 className="text-[11px] font-medium text-zinc-300 group-hover:text-white line-clamp-2">
                          {video.title}
                        </h4>
                        <p className="text-[10px] text-zinc-500 mt-1 truncate">{video.problem.title}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                
                {videos.length > 4 && (
                  <div className="px-4 py-2 border-t border-zinc-900">
                    <Link 
                      href={`/app/machines/${machine.id}`}
                      className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      View all {videos.length} videos →
                    </Link>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
