import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { Card } from '@/components/ui'
import { EnrollButton } from "./EnrollButton"

// Difficulty badge colors
const difficultyColors = {
  beginner: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  intermediate: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  advanced: 'bg-red-500/20 text-red-400 border-red-500/30',
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth()
  if (!session) redirect("/login")

  const { id } = await params

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      modules: {
        orderBy: { order: 'asc' },
        include: {
          lessons: {
            orderBy: { order: 'asc' },
            include: {
              progress: {
                where: { userId: session.user.id },
              },
            },
          },
          quizzes: {
            include: {
              attempts: {
                where: { userId: session.user.id },
                orderBy: { completedAt: 'desc' },
                take: 1,
              },
            },
          },
        },
      },
      enrollments: {
        where: { userId: session.user.id },
      },
      certificates: {
        where: { userId: session.user.id },
      },
      _count: {
        select: { enrollments: true },
      },
    },
  })

  if (!course) notFound()

  const enrollment = course.enrollments[0]
  const certificate = course.certificates[0]
  
  // Calculate progress
  const allLessons = course.modules.flatMap(m => m.lessons)
  const completedLessons = allLessons.filter(l => l.progress[0]?.completed).length
  const totalLessons = allLessons.length
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  const allQuizzes = course.modules.flatMap(m => m.quizzes)
  const passedQuizzes = allQuizzes.filter(q => q.attempts[0]?.passed).length
  const totalQuizzes = allQuizzes.length

  // Find next incomplete item
  let nextLesson: { moduleId: string; lessonId: string } | null = null
  for (const courseModule of course.modules) {
    for (const lesson of courseModule.lessons) {
      if (!lesson.progress[0]?.completed) {
        nextLesson = { moduleId: courseModule.id, lessonId: lesson.id }
        break
      }
    }
    if (nextLesson) break
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <Link
          href="/app/courses"
          className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-400 transition-colors duration-75"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Courses
        </Link>
        
        {certificate && (
          <Link
            href="/app/certificates"
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 rounded border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors duration-75"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            View Certificate
          </Link>
        )}
      </div>

      {/* Course Hero */}
      <Card className="overflow-hidden">
        <div className="relative h-48 bg-gradient-to-br from-zinc-900 to-black">
          {course.thumbnail && (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover opacity-50"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
          
          {/* Content overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-0.5 text-[10px] font-medium rounded border ${difficultyColors[course.difficulty as keyof typeof difficultyColors]}`}>
                {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
              </span>
              <span className="text-[10px] text-zinc-500">
                {formatDuration(course.duration)} • {totalLessons} lessons • {totalQuizzes} quizzes
              </span>
            </div>
            <h1 className="text-xl font-semibold text-white mb-1">{course.title}</h1>
            <p className="text-[11px] text-zinc-400">Instructor: {course.instructor}</p>
          </div>
        </div>
        
        <div className="p-6 border-t border-zinc-900">
          <p className="text-[12px] text-zinc-400 leading-relaxed mb-4">
            {course.description}
          </p>
          
          {/* Progress and Actions */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-zinc-900">
            {enrollment ? (
              <>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] text-zinc-400">Progress</span>
                    <span className="text-[11px] font-medium text-zinc-300">{progressPercent}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-sky-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-[10px] text-zinc-500">
                    <span>{completedLessons}/{totalLessons} lessons</span>
                    <span>{passedQuizzes}/{totalQuizzes} quizzes passed</span>
                  </div>
                </div>
                
                {nextLesson && (
                  <Link
                    href={`/app/courses/${course.id}/learn?lesson=${nextLesson.lessonId}`}
                    className="px-4 py-2 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors duration-75"
                  >
                    {completedLessons > 0 ? 'Continue Learning' : 'Start Course'}
                  </Link>
                )}
                
                {!nextLesson && progressPercent === 100 && !certificate && (
                  <div className="text-[11px] text-amber-400">
                    Complete all quizzes to earn your certificate
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-4 w-full">
                <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                  {course._count.enrollments} enrolled
                </div>
                <div className="ml-auto">
                  <EnrollButton courseId={course.id} />
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Course Content */}
      <div className="space-y-4">
        <h2 className="text-[13px] font-medium text-zinc-300">Course Content</h2>
        
        {course.modules.map((module, moduleIndex) => {
          const moduleLessonsComplete = module.lessons.filter(l => l.progress[0]?.completed).length
          const moduleQuizPassed = module.quizzes[0]?.attempts[0]?.passed
          
          return (
            <Card key={module.id}>
              {/* Module Header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-900">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-semibold ${
                  moduleLessonsComplete === module.lessons.length && (!module.quizzes.length || moduleQuizPassed)
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-zinc-900 text-zinc-500'
                }`}>
                  {moduleIndex + 1}
                </div>
                <div className="flex-1">
                  <h3 className="text-[13px] font-medium text-zinc-200">{module.title}</h3>
                  {module.description && (
                    <p className="text-[10px] text-zinc-500 mt-0.5">{module.description}</p>
                  )}
                </div>
                <div className="text-[10px] text-zinc-500">
                  {moduleLessonsComplete}/{module.lessons.length} complete
                </div>
              </div>
              
              {/* Lessons */}
              <div className="divide-y divide-zinc-900/50">
                {module.lessons.map((lesson, lessonIndex) => {
                  const isComplete = lesson.progress[0]?.completed
                  
                  return (
                    <Link
                      key={lesson.id}
                      href={enrollment ? `/app/courses/${course.id}/learn?lesson=${lesson.id}` : '#'}
                      className={`flex items-center gap-3 px-4 py-3 transition-colors duration-75 ${
                        enrollment 
                          ? 'hover:bg-zinc-950 cursor-pointer' 
                          : 'opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${
                        isComplete
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-zinc-900 text-zinc-600'
                      }`}>
                        {isComplete ? (
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        ) : (
                          <span className="text-[9px]">{lessonIndex + 1}</span>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] text-zinc-300 truncate">{lesson.title}</span>
                          {lesson.videoUrl && (
                            <svg className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
                            </svg>
                          )}
                        </div>
                      </div>
                      
                      <span className="text-[10px] text-zinc-600">{lesson.duration}m</span>
                      
                      {enrollment && (
                        <svg className="w-4 h-4 text-zinc-700" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                      )}
                    </Link>
                  )
                })}
                
                {/* Module Quiz */}
                {module.quizzes.map((quiz) => {
                  const attempt = quiz.attempts[0]
                  const passed = attempt?.passed
                  
                  return (
                    <Link
                      key={quiz.id}
                      href={enrollment ? `/app/courses/${course.id}/quiz/${quiz.id}` : '#'}
                      className={`flex items-center gap-3 px-4 py-3 transition-colors duration-75 ${
                        enrollment 
                          ? 'hover:bg-zinc-950 cursor-pointer' 
                          : 'opacity-50 cursor-not-allowed'
                      } ${passed ? 'bg-emerald-500/5' : 'bg-amber-500/5'}`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${
                        passed
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
                        </svg>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-medium text-zinc-300">{quiz.title}</span>
                          <span className={`px-1.5 py-0.5 text-[9px] font-medium rounded ${
                            passed 
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}>
                            {passed ? `Passed (${attempt.score}%)` : `${quiz.passingScore}% to pass`}
                          </span>
                        </div>
                      </div>
                      
                      {quiz.timeLimit && (
                        <span className="text-[10px] text-zinc-600">{quiz.timeLimit}m limit</span>
                      )}
                      
                      {enrollment && (
                        <svg className="w-4 h-4 text-zinc-700" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                      )}
                    </Link>
                  )
                })}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
