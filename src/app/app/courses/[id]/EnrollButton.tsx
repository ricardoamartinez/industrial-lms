'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function EnrollButton({ courseId }: { courseId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleEnroll = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/courses/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      })
      
      if (res.ok) {
        router.refresh()
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to enroll')
      }
    } catch (error) {
      alert('Failed to enroll')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleEnroll}
      disabled={loading}
      className="px-4 py-2 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:bg-sky-800 disabled:cursor-not-allowed rounded transition-colors duration-75"
    >
      {loading ? 'Enrolling...' : 'Enroll Now'}
    </button>
  )
}
