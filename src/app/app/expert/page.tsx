import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { 
  Card, 
  CardContent, 
  CardHeader,
  Stat,
  SectionHeader,
  EmptyState,
} from '@/components/ui'

export default async function ExpertDashboard() {
  const session = await auth()
  if (!session) redirect("/login")
  
  // Only experts can access this page
  if (session.user.accountType !== "EXPERT") {
    redirect("/app")
  }

  // Fetch expert-specific data
  const [
    coursesCreated,
    totalStudents,
    questionsToAnswer,
    recentActivity
  ] = await Promise.all([
    prisma.course.findMany({
      where: { creatorId: session.user.id },
      include: {
        _count: { select: { enrollments: true } }
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.enrollment.count({
      where: {
        course: { creatorId: session.user.id }
      }
    }),
    prisma.question.findMany({
      where: {
        status: "open",
        course: { creatorId: session.user.id }
      },
      include: {
        asker: { select: { name: true } },
        course: { select: { title: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 5
    }),
    prisma.enrollment.findMany({
      where: {
        course: { creatorId: session.user.id }
      },
      include: {
        user: { select: { name: true } },
        course: { select: { title: true } }
      },
      orderBy: { startedAt: "desc" },
      take: 10
    })
  ])

  const publishedCourses = coursesCreated.filter(c => c.published)
  const draftCourses = coursesCreated.filter(c => !c.published)

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100">
            Expert Dashboard
          </h1>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Create courses, answer questions, and help learners succeed
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Link 
            href="/app/expert/courses/new" 
            className="px-3 py-1.5 text-[11px] font-medium text-white bg-emerald-600 hover:bg-emerald-500 rounded transition-colors"
          >
            + Create Course
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat
          label="Courses Created"
          value={coursesCreated.length}
          change={{ value: `${publishedCourses.length} published`, positive: true }}
          variant="emerald"
          compact
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
          }
        />
        <Stat
          label="Total Students"
          value={totalStudents}
          variant="sky"
          compact
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          }
        />
        <Stat
          label="Questions Pending"
          value={questionsToAnswer.length}
          variant={questionsToAnswer.length > 0 ? "amber" : "default"}
          compact
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
            </svg>
          }
        />
        <Stat
          label="Draft Courses"
          value={draftCourses.length}
          variant="default"
          compact
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          }
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* My Courses */}
        <div className="lg:col-span-2 space-y-3">
          <SectionHeader 
            title="My Courses" 
            count={coursesCreated.length}
            action={{ label: "Manage all", href: "/app/expert/courses" }}
          />
          
          {coursesCreated.length === 0 ? (
            <EmptyState
              title="No courses yet"
              description="Create your first course to start teaching"
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              }
              action={{ label: "Create Course", href: "/app/expert/courses/new" }}
            />
          ) : (
            <Card>
              {coursesCreated.slice(0, 5).map((course) => (
                <Link
                  key={course.id}
                  href={`/app/expert/courses/${course.id}`}
                  className="flex items-center gap-4 p-4 hover:bg-zinc-800/50 transition-colors border-b border-zinc-800 last:border-0 group"
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-12 rounded bg-zinc-800 flex items-center justify-center shrink-0">
                    {course.thumbnail ? (
                      <img 
                        src={course.thumbnail} 
                        alt={course.title}
                        className="w-full h-full object-cover rounded"
                      />
                    ) : (
                      <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                      </svg>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[13px] font-medium text-zinc-200 truncate group-hover:text-white">
                        {course.title}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                        course.published 
                          ? "bg-emerald-500/10 text-emerald-400" 
                          : "bg-zinc-700 text-zinc-400"
                      }`}>
                        {course.published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                      <span>{course._count.enrollments} students</span>
                      <span>{course.difficulty}</span>
                      <span>{course.duration} min</span>
                    </div>
                  </div>

                  <svg className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </Link>
              ))}
            </Card>
          )}
        </div>

        {/* Questions to Answer */}
        <div className="space-y-3">
          <SectionHeader 
            title="Questions" 
            count={questionsToAnswer.length}
            action={{ label: "View all", href: "/app/expert/questions" }}
          />
          
          {questionsToAnswer.length === 0 ? (
            <Card padding="md">
              <div className="flex items-center gap-2 text-[12px] text-zinc-500">
                <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                All questions answered!
              </div>
            </Card>
          ) : (
            <Card>
              {questionsToAnswer.map((question) => (
                <Link
                  key={question.id}
                  href={`/app/questions/${question.id}`}
                  className="block p-3 hover:bg-zinc-800/50 transition-colors border-b border-zinc-800 last:border-0 group"
                >
                  <p className="text-[12px] font-medium text-zinc-200 truncate group-hover:text-white mb-1">
                    {question.title}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                    <span>by {question.asker.name}</span>
                    {question.course && (
                      <>
                        <span>•</span>
                        <span className="truncate">{question.course.title}</span>
                      </>
                    )}
                  </div>
                </Link>
              ))}
            </Card>
          )}

          {/* Recent Activity */}
          <div className="space-y-3 mt-4">
            <SectionHeader title="Recent Enrollments" count={recentActivity.length} />
            
            {recentActivity.length === 0 ? (
              <Card padding="md">
                <p className="text-[12px] text-zinc-500">No enrollments yet</p>
              </Card>
            ) : (
              <Card>
                {recentActivity.slice(0, 5).map((enrollment) => (
                  <div
                    key={enrollment.id}
                    className="flex items-center gap-3 p-3 border-b border-zinc-800 last:border-0"
                  >
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[11px] font-medium text-zinc-400">
                      {enrollment.user.name?.charAt(0) || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-zinc-300 truncate">
                        <span className="font-medium">{enrollment.user.name}</span>
                        {" enrolled in "}
                        <span className="text-zinc-400">{enrollment.course.title}</span>
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {new Date(enrollment.startedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
