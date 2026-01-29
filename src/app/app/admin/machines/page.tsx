"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

interface Machine {
  id: string
  name: string
  description: string
  imageUrl: string | null
  manufacturer: string | null
  model: string | null
  serialNumber: string | null
  location: string | null
  status: string
}

export default function AdminMachinesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit')
  
  const [machines, setMachines] = useState<Machine[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editMachine, setEditMachine] = useState<Machine | null>(null)
  const [formData, setFormData] = useState({
    name: '', description: '', imageUrl: '', manufacturer: '',
    model: '', serialNumber: '', location: '', status: 'operational'
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchMachines() }, [])

  useEffect(() => {
    if (editId && machines.length > 0) {
      const machine = machines.find(m => m.id === editId)
      if (machine) {
        setEditMachine(machine)
        setFormData({
          name: machine.name, description: machine.description,
          imageUrl: machine.imageUrl || '', manufacturer: machine.manufacturer || '',
          model: machine.model || '', serialNumber: machine.serialNumber || '',
          location: machine.location || '', status: machine.status
        })
        setShowForm(true)
      }
    }
  }, [editId, machines])

  const fetchMachines = async () => {
    try {
      const res = await fetch('/api/admin/machines')
      if (res.ok) setMachines(await res.json())
    } finally { setLoading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const url = editMachine ? `/api/admin/machines/${editMachine.id}` : '/api/admin/machines'
      const res = await fetch(url, {
        method: editMachine ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        setShowForm(false)
        setEditMachine(null)
        setFormData({ name: '', description: '', imageUrl: '', manufacturer: '', model: '', serialNumber: '', location: '', status: 'operational' })
        fetchMachines()
        router.replace('/app/admin/machines')
      }
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this machine?')) return
    await fetch(`/api/admin/machines/${id}`, { method: 'DELETE' })
    fetchMachines()
  }

  const resetForm = () => {
    setShowForm(false)
    setEditMachine(null)
    setFormData({ name: '', description: '', imageUrl: '', manufacturer: '', model: '', serialNumber: '', location: '', status: 'operational' })
    router.replace('/app/admin/machines')
  }

  const inputClass = "w-full px-3 py-2 text-[13px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-75"
  const labelClass = "block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1"

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-900">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Manage Machines</h1>
          <p className="text-[11px] text-zinc-500 mt-0.5">{machines.length} machine{machines.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-3 py-1.5 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors"
        >
          + Add Machine
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg bg-black border border-zinc-900 rounded-lg shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-900">
              <h2 className="text-[14px] font-semibold text-zinc-100">
                {editMachine ? 'Edit Machine' : 'Add Machine'}
              </h2>
              <button onClick={resetForm} className="text-zinc-500 hover:text-zinc-300">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={labelClass}>Name *</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={inputClass} placeholder="e.g., Haas VF-2" />
                </div>
                <div>
                  <label className={labelClass}>Manufacturer</label>
                  <input type="text" value={formData.manufacturer} onChange={e => setFormData({...formData, manufacturer: e.target.value})} className={inputClass} placeholder="e.g., Haas" />
                </div>
                <div>
                  <label className={labelClass}>Model</label>
                  <input type="text" value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})} className={inputClass} placeholder="e.g., VF-2" />
                </div>
                <div>
                  <label className={labelClass}>Serial Number</label>
                  <input type="text" value={formData.serialNumber} onChange={e => setFormData({...formData, serialNumber: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className={inputClass} placeholder="e.g., Building A" />
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className={inputClass}>
                    <option value="operational">Operational</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Image URL</label>
                  <input type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className={inputClass} placeholder="https://..." />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>Description *</label>
                  <textarea required rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={inputClass} placeholder="Brief description of the machine..." />
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={resetForm} className="px-3 py-1.5 text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-1.5 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 rounded transition-colors">
                  {saving ? 'Saving...' : (editMachine ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="text-center py-8 text-zinc-500 text-[13px]">Loading...</div>
      ) : machines.length === 0 ? (
        <div className="text-center py-12 border border-zinc-900 rounded-lg bg-black">
          <p className="text-zinc-500 text-[13px] mb-3">No machines yet</p>
          <button onClick={() => setShowForm(true)} className="text-[12px] text-sky-400 hover:text-sky-300">
            Add your first machine →
          </button>
        </div>
      ) : (
        <div className="border border-zinc-900 rounded-lg bg-black divide-y divide-zinc-900">
          {machines.map(machine => (
            <div key={machine.id} className="flex items-center gap-4 p-3 hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75">
              {/* Image */}
              <div className="w-14 h-14 rounded-md bg-zinc-950 overflow-hidden flex-shrink-0">
                {machine.imageUrl ? (
                  <img src={machine.imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
                    </svg>
                  </div>
                )}
              </div>
              
              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-zinc-200">{machine.name}</span>
                  <span className={`px-1.5 py-0.5 text-[9px] font-medium rounded ${
                    machine.status === 'operational' ? 'bg-emerald-500/15 text-emerald-400' :
                    machine.status === 'maintenance' ? 'bg-amber-500/15 text-amber-400' :
                    'bg-red-500/15 text-red-400'
                  }`}>
                    {machine.status.toUpperCase()}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 truncate">
                  {[machine.manufacturer, machine.model, machine.location].filter(Boolean).join(' • ')}
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex items-center gap-1">
                <Link href={`/app/machines/${machine.id}`} className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 rounded transition-colors duration-75">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </Link>
                <button onClick={() => { setEditMachine(machine); setFormData({ name: machine.name, description: machine.description, imageUrl: machine.imageUrl || '', manufacturer: machine.manufacturer || '', model: machine.model || '', serialNumber: machine.serialNumber || '', location: machine.location || '', status: machine.status }); setShowForm(true) }} className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </button>
                <button onClick={() => handleDelete(machine.id)} className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
