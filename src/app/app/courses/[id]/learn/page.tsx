import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { Card } from '@/components/ui'
import { LessonContent } from "./LessonContent"
import { LessonNavigation } from "./LessonNavigation"

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  return match?.[1] || null
}

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ lesson?: string }>
}) {
  const session = await auth()
  if (!session) redirect("/login")

  const { id: courseId } = await params
  const { lesson: lessonId } = await searchParams

  // Fetch course with modules and lessons
  const course = await prisma.course.findUnique({
    where: { id: courseId },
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
    },
  })

  if (!course) notFound()

  // Check enrollment
  const enrollment = course.enrollments[0]
  if (!enrollment) {
    redirect(`/app/courses/${courseId}`)
  }

  // Get all lessons in order
  const allLessons = course.modules.flatMap(m => 
    m.lessons.map(l => ({ ...l, moduleTitle: m.title, moduleId: m.id }))
  )

  // Find current lesson (from URL or first incomplete)
  let currentLesson = lessonId 
    ? allLessons.find(l => l.id === lessonId)
    : allLessons.find(l => !l.progress[0]?.completed) || allLessons[0]

  if (!currentLesson) {
    currentLesson = allLessons[0]
  }

  if (!currentLesson) notFound()

  // Get current lesson's progress
  const lessonProgress = currentLesson.progress[0]

  // Find prev/next lessons
  const currentIndex = allLessons.findIndex(l => l.id === currentLesson!.id)
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null

  // Find the module's quiz if this is the last lesson in module
  const currentModule = course.modules.find(m => m.id === currentLesson!.moduleId)
  const isLastLessonInModule = currentModule?.lessons[currentModule.lessons.length - 1]?.id === currentLesson.id
  const moduleQuiz = isLastLessonInModule && currentModule?.quizzes[0]

  // Calculate overall progress
  const completedCount = allLessons.filter(l => l.progress[0]?.completed).length
  const progressPercent = Math.round((completedCount / allLessons.length) * 100)

  const youtubeId = currentLesson.videoUrl ? getYouTubeId(currentLesson.videoUrl) : null

  return (
    <div className="min-h-screen bg-black">
      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-20 bg-black/95 backdrop-blur border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href={`/app/courses/${courseId}`}
            className="flex items-center gap-2 text-[11px] text-zinc-500 hover:text-zinc-400 transition-colors duration-75"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            <span className="hidden sm:inline">{course.title}</span>
            <span className="sm:hidden">Back</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-sky-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[10px] text-zinc-500">{progressPercent}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 p-4">
          {/* Main Content */}
          <div className="flex-1 space-y-6">
            {/* Video Player */}
            {youtubeId && (
              <div className="relative aspect-video bg-zinc-950 rounded-lg overflow-hidden border border-zinc-900">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={currentLesson.title}
                />
              </div>
            )}

            {/* Lesson Info */}
            <div className="space-y-2">
              <div className="text-[10px] text-zinc-500">{currentLesson.moduleTitle}</div>
              <h1 className="text-lg font-semibold text-zinc-100">{currentLesson.title}</h1>
              <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                <span>{currentLesson.duration} min</span>
                {lessonProgress?.completed && (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Completed
                  </span>
                )}
              </div>
            </div>

            {/* Lesson Content */}
            <LessonContent 
              lessonId={currentLesson.id}
              content={currentLesson.content}
              isCompleted={!!lessonProgress?.completed}
            />

            {/* Navigation */}
            <LessonNavigation
              courseId={courseId}
              currentLessonId={currentLesson.id}
              prevLesson={prevLesson}
              nextLesson={nextLesson}
              moduleQuiz={moduleQuiz}
              isCompleted={!!lessonProgress?.completed}
            />
          </div>

          {/* Sidebar - Lesson List */}
          <div className="lg:w-80 space-y-4">
            <Card className="sticky top-20 max-h-[calc(100vh-120px)] overflow-y-auto">
              <div className="p-3 border-b border-zinc-900">
                <h2 className="text-[12px] font-medium text-zinc-300">Course Content</h2>
              </div>
              
              {course.modules.map((module, moduleIndex) => (
                <div key={module.id}>
                  <div className="px-3 py-2 bg-zinc-950/50 border-b border-zinc-900">
                    <div className="text-[10px] text-zinc-500">Module {moduleIndex + 1}</div>
                    <div className="text-[11px] font-medium text-zinc-400">{module.title}</div>
                  </div>
                  
                  <div className="divide-y divide-zinc-900/50">
                    {module.lessons.map((lesson, lessonIndex) => {
                      const isActive = lesson.id === currentLesson?.id
                      const isComplete = lesson.progress[0]?.completed
                      
                      return (
                        <Link
                          key={lesson.id}
                          href={`/app/courses/${courseId}/learn?lesson=${lesson.id}`}
                          className={`flex items-center gap-2 px-3 py-2 text-[11px] transition-colors duration-75 ${
                            isActive 
                              ? 'bg-sky-500/10 text-sky-400' 
                              : 'hover:bg-zinc-950 text-zinc-400'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                            isComplete
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : isActive
                              ? 'bg-sky-500/20 text-sky-400'
                              : 'bg-zinc-900 text-zinc-600'
                          }`}>
                            {isComplete ? (
                              <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                              </svg>
                            ) : (
                              <span className="text-[8px]">{lessonIndex + 1}</span>
                            )}
                          </div>
                          <span className="truncate flex-1">{lesson.title}</span>
                          <span className="text-[9px] text-zinc-600">{lesson.duration}m</span>
                        </Link>
                      )
                    })}
                    
                    {/* Module Quiz Link */}
                    {module.quizzes.map((quiz) => {
                      const passed = quiz.attempts[0]?.passed
                      
                      return (
                        <Link
                          key={quiz.id}
                          href={`/app/courses/${courseId}/quiz/${quiz.id}`}
                          className={`flex items-center gap-2 px-3 py-2 text-[11px] transition-colors duration-75 ${
                            passed 
                              ? 'bg-emerald-500/5 text-emerald-400' 
                              : 'bg-amber-500/5 text-amber-400 hover:bg-amber-500/10'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                            passed
                              ? 'bg-emerald-500/20'
                              : 'bg-amber-500/20'
                          }`}>
                            <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
                            </svg>
                          </div>
                          <span className="truncate flex-1">{quiz.title}</span>
                          {passed && <span className="text-[9px]">✓</span>}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
