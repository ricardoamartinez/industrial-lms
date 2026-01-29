"use client"

import { useState, useEffect } from "react"

interface MarkCompleteProps { solutionId: string }

export default function MarkComplete({ solutionId }: MarkCompleteProps) {
  const [status, setStatus] = useState<'not_started' | 'in_progress' | 'completed'>('not_started')
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchProgress() }, [solutionId])

  const fetchProgress = async () => {
    try {
      const res = await fetch(`/api/progress?solutionId=${solutionId}`)
      if (res.ok) setStatus((await res.json()).status || 'not_started')
    } catch (e) { console.error('Failed to fetch progress:', e) }
  }

  const handleToggle = async () => {
    if (loading) return
    setLoading(true)
    const newStatus = status === 'completed' ? 'not_started' : 'completed'
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ solutionId, status: newStatus })
      })
      if (res.ok) setStatus(newStatus)
    } finally { setLoading(false) }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
        status === 'completed'
          ? 'bg-emerald-500/15 text-emerald-400'
          : 'text-zinc-500 hover:text-emerald-400 hover:bg-emerald-500/10 border border-zinc-700/50'
      }`}
    >
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {status === 'completed' ? 'Done' : 'Mark Done'}
    </button>
  )
}
