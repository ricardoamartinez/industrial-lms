"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

interface Machine { id: string; name: string }
interface Problem {
  id: string; title: string; description: string; severity: string
  status: string; machineId: string; machine: Machine; createdAt: string
}

export default function AdminProblemsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit')
  const machineId = searchParams.get('machineId')
  
  const [problems, setProblems] = useState<Problem[]>([])
  const [machines, setMachines] = useState<Machine[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(!!machineId)
  const [editProblem, setEditProblem] = useState<Problem | null>(null)
  const [formData, setFormData] = useState({
    title: '', description: '', severity: 'medium', status: 'open', machineId: machineId || ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (editId && problems.length > 0) {
      const problem = problems.find(p => p.id === editId)
      if (problem) {
        setEditProblem(problem)
        setFormData({
          title: problem.title, description: problem.description,
          severity: problem.severity, status: problem.status, machineId: problem.machineId
        })
        setShowForm(true)
      }
    }
  }, [editId, problems])

  const fetchData = async () => {
    try {
      const [problemsRes, machinesRes] = await Promise.all([
        fetch('/api/admin/problems'), fetch('/api/admin/machines')
      ])
      if (problemsRes.ok) setProblems(await problemsRes.json())
      if (machinesRes.ok) setMachines(await machinesRes.json())
    } finally { setLoading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const url = editProblem ? `/api/admin/problems/${editProblem.id}` : '/api/admin/problems'
      const res = await fetch(url, {
        method: editProblem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        resetForm()
        router.push('/app/admin/problems')
        fetchData()
      }
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this problem and its solutions?')) return
    await fetch(`/api/admin/problems/${id}`, { method: 'DELETE' })
    fetchData()
  }

  const resetForm = () => {
    setShowForm(false)
    setEditProblem(null)
    setFormData({ title: '', description: '', severity: 'medium', status: 'open', machineId: '' })
    router.replace('/app/admin/problems')
  }

  const inputClass = "w-full px-3 py-2 text-[13px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-75"
  const labelClass = "block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1"

  const severityBadge = (s: string) => {
    const styles: Record<string, string> = {
      critical: 'bg-red-500/15 text-red-400',
      high: 'bg-orange-500/15 text-orange-400',
      medium: 'bg-yellow-500/15 text-yellow-400',
      low: 'bg-blue-500/15 text-blue-400'
    }
    const labels: Record<string, string> = { critical: 'CRIT', high: 'HIGH', medium: 'MED', low: 'LOW' }
    return <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${styles[s] || styles.medium}`}>{labels[s] || s}</span>
  }

  const statusDot = (s: string) => {
    const colors: Record<string, string> = {
      open: 'bg-red-500', in_progress: 'bg-amber-500', resolved: 'bg-emerald-500'
    }
    return <span className={`w-2 h-2 rounded-full ${colors[s] || colors.open}`} />
  }

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-900">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Manage Problems</h1>
          <p className="text-[11px] text-zinc-500 mt-0.5">{problems.length} problem{problems.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowForm(true)} className="px-3 py-1.5 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors">
          + Add Problem
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg bg-black border border-zinc-900 rounded-lg shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-900">
              <h2 className="text-[14px] font-semibold text-zinc-100">{editProblem ? 'Edit' : 'Add'} Problem</h2>
              <button onClick={resetForm} className="text-zinc-500 hover:text-zinc-300">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className={labelClass}>Machine *</label>
                <select required value={formData.machineId} onChange={e => setFormData({...formData, machineId: e.target.value})} className={inputClass}>
                  <option value="">Select machine...</option>
                  {machines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Title *</label>
                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className={inputClass} placeholder="Brief problem title" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Severity</label>
                  <select value={formData.severity} onChange={e => setFormData({...formData, severity: e.target.value})} className={inputClass}>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className={inputClass}>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass}>Description *</label>
                <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={inputClass} placeholder="Detailed description of the problem..." />
              </div>
              
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={resetForm} className="px-3 py-1.5 text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-1.5 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 rounded transition-colors">
                  {saving ? 'Saving...' : (editProblem ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="text-center py-8 text-zinc-500 text-[13px]">Loading...</div>
      ) : problems.length === 0 ? (
        <div className="text-center py-12 border border-zinc-900 rounded-lg bg-black">
          <p className="text-zinc-500 text-[13px] mb-3">No problems yet</p>
          <button onClick={() => setShowForm(true)} className="text-[12px] text-sky-400 hover:text-sky-300">Add your first problem →</button>
        </div>
      ) : (
        <div className="border border-zinc-900 rounded-lg bg-black divide-y divide-zinc-900">
          {problems.map(problem => (
            <div key={problem.id} className="flex items-center gap-4 p-3 hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75">
              {statusDot(problem.status)}
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-zinc-200">{problem.title}</span>
                  {severityBadge(problem.severity)}
                </div>
                <div className="text-[11px] text-zinc-500">
                  {problem.machine.name} • {new Date(problem.createdAt).toLocaleDateString()}
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                <Link href={`/app/problems/${problem.id}`} className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </Link>
                <button onClick={() => { setEditProblem(problem); setFormData({ title: problem.title, description: problem.description, severity: problem.severity, status: problem.status, machineId: problem.machineId }); setShowForm(true) }} className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                </button>
                <button onClick={() => handleDelete(problem.id)} className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
