'use client'

import Link from 'next/link'

interface LessonNavigationProps {
  courseId: string
  currentLessonId: string
  prevLesson: { id: string; title: string } | null
  nextLesson: { id: string; title: string } | null
  moduleQuiz: { id: string; title: string } | null | false
  isCompleted: boolean
}

export function LessonNavigation({
  courseId,
  currentLessonId,
  prevLesson,
  nextLesson,
  moduleQuiz,
  isCompleted,
}: LessonNavigationProps) {
  return (
    <div className="flex items-center justify-between gap-4 pt-4 border-t border-zinc-900">
      {/* Previous Lesson */}
      <div className="flex-1">
        {prevLesson && (
          <Link
            href={`/app/courses/${courseId}/learn?lesson=${prevLesson.id}`}
            className="flex items-center gap-2 text-[11px] text-zinc-500 hover:text-zinc-400 transition-colors duration-75"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            <div className="text-left">
              <div className="text-[10px] text-zinc-600">Previous</div>
              <div className="truncate max-w-[150px]">{prevLesson.title}</div>
            </div>
          </Link>
        )}
      </div>

      {/* Center - Quiz or Continue */}
      <div className="flex-shrink-0">
        {moduleQuiz && isCompleted && (
          <Link
            href={`/app/courses/${courseId}/quiz/${moduleQuiz.id}`}
            className="px-4 py-2 bg-amber-500/10 text-amber-400 text-[11px] font-medium rounded-lg hover:bg-amber-500/20 transition-colors duration-75 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
            </svg>
            Take Module Quiz
          </Link>
        )}
      </div>

      {/* Next Lesson */}
      <div className="flex-1 flex justify-end">
        {nextLesson && (
          <Link
            href={`/app/courses/${courseId}/learn?lesson=${nextLesson.id}`}
            className="flex items-center gap-2 text-[11px] text-zinc-500 hover:text-zinc-400 transition-colors duration-75"
          >
            <div className="text-right">
              <div className="text-[10px] text-zinc-600">Next</div>
              <div className="truncate max-w-[150px]">{nextLesson.title}</div>
            </div>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </Link>
        )}
      </div>
    </div>
  )
}
