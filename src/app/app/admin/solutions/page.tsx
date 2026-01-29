"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

interface Problem { id: string; title: string; machine: { name: string } }
interface Solution {
  id: string; title: string; description: string; videoUrl: string | null
  problemId: string; problem: Problem; createdAt: string
}

export default function AdminSolutionsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit')
  const problemId = searchParams.get('problemId')
  
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [problems, setProblems] = useState<Problem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(!!problemId)
  const [editSolution, setEditSolution] = useState<Solution | null>(null)
  const [formData, setFormData] = useState({
    title: '', description: '', videoUrl: '', problemId: problemId || ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (editId && solutions.length > 0) {
      const solution = solutions.find(s => s.id === editId)
      if (solution) {
        setEditSolution(solution)
        setFormData({
          title: solution.title, description: solution.description,
          videoUrl: solution.videoUrl || '', problemId: solution.problemId
        })
        setShowForm(true)
      }
    }
  }, [editId, solutions])

  const fetchData = async () => {
    try {
      const [solutionsRes, problemsRes] = await Promise.all([
        fetch('/api/admin/solutions'), fetch('/api/admin/problems')
      ])
      if (solutionsRes.ok) setSolutions(await solutionsRes.json())
      if (problemsRes.ok) setProblems(await problemsRes.json())
    } finally { setLoading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const url = editSolution ? `/api/admin/solutions/${editSolution.id}` : '/api/admin/solutions'
      const res = await fetch(url, {
        method: editSolution ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        resetForm()
        router.push('/app/admin/solutions')
        fetchData()
      }
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this solution?')) return
    await fetch(`/api/admin/solutions/${id}`, { method: 'DELETE' })
    fetchData()
  }

  const resetForm = () => {
    setShowForm(false)
    setEditSolution(null)
    setFormData({ title: '', description: '', videoUrl: '', problemId: '' })
    router.replace('/app/admin/solutions')
  }

  const getVideoId = (url: string) => {
    const match = url.match(/(?:v=|embed\/|youtu\.be\/)([a-zA-Z0-9_-]+)/)
    return match ? match[1] : null
  }

  const inputClass = "w-full px-3 py-2 text-[13px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-75"
  const labelClass = "block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1"

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-900">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Manage Solutions</h1>
          <p className="text-[11px] text-zinc-500 mt-0.5">{solutions.length} solution{solutions.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowForm(true)} className="px-3 py-1.5 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors">
          + Add Solution
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg bg-black border border-zinc-900 rounded-lg shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-900">
              <h2 className="text-[14px] font-semibold text-zinc-100">{editSolution ? 'Edit' : 'Add'} Solution</h2>
              <button onClick={resetForm} className="text-zinc-500 hover:text-zinc-300">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className={labelClass}>Problem *</label>
                <select required value={formData.problemId} onChange={e => setFormData({...formData, problemId: e.target.value})} className={inputClass}>
                  <option value="">Select problem...</option>
                  {problems.map(p => <option key={p.id} value={p.id}>{p.machine.name} — {p.title}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Title *</label>
                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className={inputClass} placeholder="Solution title" />
              </div>
              <div>
                <label className={labelClass}>Video URL</label>
                <input type="url" value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} className={inputClass} placeholder="https://youtube.com/watch?v=..." />
                <p className="text-[10px] text-zinc-500 mt-1">YouTube URL for training video (optional)</p>
              </div>
              <div>
                <label className={labelClass}>Description *</label>
                <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={inputClass} placeholder="Step-by-step solution instructions..." />
              </div>
              
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={resetForm} className="px-3 py-1.5 text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-1.5 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 rounded transition-colors">
                  {saving ? 'Saving...' : (editSolution ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="text-center py-8 text-zinc-500 text-[13px]">Loading...</div>
      ) : solutions.length === 0 ? (
        <div className="text-center py-12 border border-zinc-900 rounded-lg bg-black">
          <p className="text-zinc-500 text-[13px] mb-3">No solutions yet</p>
          <button onClick={() => setShowForm(true)} className="text-[12px] text-sky-400 hover:text-sky-300">Add your first solution →</button>
        </div>
      ) : (
        <div className="border border-zinc-900 rounded-lg bg-black divide-y divide-zinc-900">
          {solutions.map(solution => {
            const videoId = solution.videoUrl ? getVideoId(solution.videoUrl) : null
            return (
              <div key={solution.id} className="flex items-center gap-4 p-3 hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75">
                {/* Thumbnail */}
                <div className="w-20 h-12 rounded-md bg-zinc-950 overflow-hidden flex-shrink-0">
                  {videoId ? (
                    <img src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                    </div>
                  )}
                </div>
                
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-zinc-200 truncate">{solution.title}</span>
                    {videoId && (
                      <span className="px-1.5 py-0.5 text-[9px] font-medium rounded bg-red-500/15 text-red-400">VIDEO</span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-500 truncate">
                    {solution.problem.machine.name} • {solution.problem.title}
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-1">
                  <Link href={`/app/problems/${solution.problemId}`} className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </Link>
                  <button onClick={() => { setEditSolution(solution); setFormData({ title: solution.title, description: solution.description, videoUrl: solution.videoUrl || '', problemId: solution.problemId }); setShowForm(true) }} className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                  </button>
                  <button onClick={() => handleDelete(solution.id)} className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
