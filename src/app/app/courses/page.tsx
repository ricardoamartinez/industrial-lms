import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { 
  Card, 
  SectionHeader,
  Badge,
} from '@/components/ui'

// Difficulty badge colors
const difficultyColors = {
  beginner: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  intermediate: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  advanced: 'bg-red-500/20 text-red-400 border-red-500/30',
}

// Format duration in hours and minutes
function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ difficulty?: string; search?: string }>
}) {
  const session = await auth()
  if (!session) redirect("/login")

  const params = await searchParams
  const difficultyFilter = params?.difficulty
  const searchQuery = params?.search?.toLowerCase()

  // Fetch courses with enrollment status
  const courses = await prisma.course.findMany({
    where: {
      published: true,
      ...(difficultyFilter && difficultyFilter !== 'all' ? { difficulty: difficultyFilter } : {}),
    },
    include: {
      modules: {
        include: {
          lessons: true,
          quizzes: true,
        },
      },
      enrollments: {
        where: { userId: session.user.id },
      },
      _count: {
        select: { enrollments: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Client-side search filter for title/description
  const filteredCourses = searchQuery
    ? courses.filter(c => 
        c.title.toLowerCase().includes(searchQuery) ||
        c.description.toLowerCase().includes(searchQuery) ||
        c.instructor.toLowerCase().includes(searchQuery)
      )
    : courses

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100">Training Courses</h1>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Structured learning paths for industrial skills
          </p>
        </div>
        
        <Link
          href="/app/certificates"
          className="px-3 py-1.5 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 rounded border border-zinc-800 transition-colors duration-75"
        >
          My Certificates
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <form className="flex-1 min-w-[200px] max-w-md">
          <input
            type="text"
            name="search"
            placeholder="Search courses..."
            defaultValue={searchQuery}
            className="w-full px-3 py-2 text-[12px] bg-black border border-zinc-900 rounded-lg text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 transition-colors duration-75"
          />
        </form>
        
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-zinc-500">Difficulty:</span>
          <div className="flex gap-1">
            {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
              <Link
                key={level}
                href={`/app/courses${level !== 'all' ? `?difficulty=${level}` : ''}`}
                className={`px-2.5 py-1 text-[10px] font-medium rounded border transition-colors duration-75 ${
                  (difficultyFilter === level || (!difficultyFilter && level === 'all'))
                    ? 'bg-zinc-800 border-zinc-700 text-zinc-200'
                    : 'bg-black border-zinc-900 text-zinc-500 hover:text-zinc-400 hover:border-zinc-800'
                }`}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <Card padding="md" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-sky-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
            </svg>
          </div>
          <div>
            <div className="text-[20px] font-semibold text-zinc-100">{courses.length}</div>
            <div className="text-[10px] text-zinc-500">Available Courses</div>
          </div>
        </Card>
        
        <Card padding="md" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="text-[20px] font-semibold text-zinc-100">
              {courses.filter(c => c.enrollments.length > 0 && c.enrollments[0]?.completedAt).length}
            </div>
            <div className="text-[10px] text-zinc-500">Completed</div>
          </div>
        </Card>
        
        <Card padding="md" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="text-[20px] font-semibold text-zinc-100">
              {courses.filter(c => c.enrollments.length > 0 && !c.enrollments[0]?.completedAt).length}
            </div>
            <div className="text-[10px] text-zinc-500">In Progress</div>
          </div>
        </Card>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <Card padding="lg" className="text-center">
          <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
          </div>
          <h3 className="text-[13px] font-medium text-zinc-300">No courses found</h3>
          <p className="text-[11px] text-zinc-500 mt-1">Try adjusting your filters</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => {
            const enrollment = course.enrollments[0]
            const lessonCount = course.modules.reduce((acc, m) => acc + m.lessons.length, 0)
            const quizCount = course.modules.reduce((acc, m) => acc + m.quizzes.length, 0)
            
            return (
              <Link
                key={course.id}
                href={`/app/courses/${course.id}`}
                className="group block"
              >
                <Card hover className="overflow-hidden h-full">
                  {/* Thumbnail */}
                  <div className="relative h-36 bg-gradient-to-br from-zinc-900 to-black overflow-hidden">
                    {course.thumbnail && (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-70 group-hover:scale-105 transition-all duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-medium rounded border ${difficultyColors[course.difficulty as keyof typeof difficultyColors]}`}>
                        {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
                      </span>
                    </div>
                    
                    {/* Progress indicator if enrolled */}
                    {enrollment && (
                      <div className="absolute top-3 right-3">
                        {enrollment.completedAt ? (
                          <div className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                            Complete
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded bg-sky-500/20 text-sky-400 border border-sky-500/30">
                            {Math.round(enrollment.progress)}% done
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Title overlay */}
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-[14px] font-semibold text-white leading-tight">
                        {course.title}
                      </h3>
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="p-4 space-y-3">
                    <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                    
                    <div className="flex items-center gap-3 pt-2 border-t border-zinc-900">
                      <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {formatDuration(course.duration)}
                      </div>
                      
                      <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
                        </svg>
                        {lessonCount} lessons
                      </div>
                      
                      <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
                        </svg>
                        {quizCount} quizzes
                      </div>
                      
                      <div className="ml-auto flex items-center gap-1 text-[10px] text-zinc-500">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                        </svg>
                        {course._count.enrollments}
                      </div>
                    </div>
                    
                    {/* Instructor */}
                    <div className="text-[10px] text-zinc-600">
                      Instructor: {course.instructor}
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
