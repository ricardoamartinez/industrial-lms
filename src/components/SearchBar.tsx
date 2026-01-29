"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"

interface SearchResults {
  videos: Array<{ id: string; title: string; videoUrl: string; problemId: string; problem: { title: string; severity: string; machine: { name: string } } }>
  machines: Array<{ id: string; name: string; manufacturer: string | null; location: string | null; status: string; imageUrl: string | null }>
  problems: Array<{ id: string; title: string; severity: string; status: string; machine: { name: string } }>
  solutions: Array<{ id: string; title: string; problemId: string; problem: { title: string; machine: { name: string } } }>
}

export default function SearchBar() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResults | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.length < 2) { setResults(null); return }
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        if (res.ok) { setResults(await res.json()); setIsOpen(true) }
      } finally { setLoading(false) }
    }, 150) // Faster debounce
    return () => clearTimeout(timer)
  }, [query])

  const handleSelect = (url: string) => { setIsOpen(false); setQuery(""); router.push(url) }

  const getVideoId = (url: string) => {
    const match = url.match(/(?:v=|embed\/|youtu\.be\/)([a-zA-Z0-9_-]+)/)
    return match ? match[1] : null
  }

  const totalResults = results ? results.videos.length + results.machines.length + results.problems.length + results.solutions.length : 0

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results && setIsOpen(true)}
          placeholder="Search..."
          className="w-full pl-10 pr-4 py-2 text-[13px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-75"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {isOpen && results && totalResults > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-black border border-zinc-900 rounded-lg shadow-2xl overflow-hidden z-50 max-h-[70vh] overflow-y-auto">
          {results.videos.length > 0 && (
            <div>
              <div className="px-3 py-2 text-[10px] font-medium text-red-400 uppercase tracking-wider bg-zinc-950 flex items-center gap-2">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                Videos
              </div>
              {results.videos.map(v => {
                const videoId = getVideoId(v.videoUrl)
                return (
                  <button key={v.id} onClick={() => handleSelect(`/app/problems/${v.problemId}`)} className="w-full px-3 py-2 text-left hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75 flex items-center gap-3">
                    <div className="w-14 h-9 rounded bg-zinc-950 overflow-hidden flex-shrink-0 relative">
                      {videoId ? <img src={`https://img.youtube.com/vi/${videoId}/default.jpg`} alt="" className="w-full h-full object-cover" /> : (
                        <div className="w-full h-full flex items-center justify-center"><svg className="w-4 h-4 text-zinc-700" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></div>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-5 h-5 rounded-full bg-red-500/80 flex items-center justify-center">
                          <svg className="w-2.5 h-2.5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] text-zinc-200 truncate">{v.title}</div>
                      <div className="text-[10px] text-zinc-600 truncate">{v.problem.machine.name}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {results.machines.length > 0 && (
            <div>
              <div className="px-3 py-2 text-[10px] font-medium text-zinc-500 uppercase tracking-wider bg-zinc-950">Machines</div>
              {results.machines.map(m => (
                <button key={m.id} onClick={() => handleSelect(`/app/machines/${m.id}`)} className="w-full px-3 py-2 text-left hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75 flex items-center gap-3">
                  <div className="w-7 h-7 rounded bg-zinc-950 overflow-hidden flex-shrink-0">
                    {m.imageUrl ? <img src={m.imageUrl} alt="" className="w-full h-full object-cover" /> : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className={`w-2 h-2 rounded-full ${m.status === 'operational' ? 'bg-emerald-400' : m.status === 'maintenance' ? 'bg-amber-400' : 'bg-red-400'}`} />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-[12px] text-zinc-200">{m.name}</div>
                    <div className="text-[10px] text-zinc-600">{m.location || m.manufacturer}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.problems.length > 0 && (
            <div>
              <div className="px-3 py-2 text-[10px] font-medium text-zinc-500 uppercase tracking-wider bg-zinc-950">Problems</div>
              {results.problems.map(p => (
                <button key={p.id} onClick={() => handleSelect(`/app/problems/${p.id}`)} className="w-full px-3 py-2 text-left hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75">
                  <div className="text-[12px] text-zinc-200">{p.title}</div>
                  <div className="text-[10px] text-zinc-600">{p.machine.name}</div>
                </button>
              ))}
            </div>
          )}

          {results.solutions.length > 0 && (
            <div>
              <div className="px-3 py-2 text-[10px] font-medium text-zinc-500 uppercase tracking-wider bg-zinc-950">Solutions</div>
              {results.solutions.map(s => (
                <button key={s.id} onClick={() => handleSelect(`/app/problems/${s.problemId}`)} className="w-full px-3 py-2 text-left hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75">
                  <div className="text-[12px] text-zinc-200">{s.title}</div>
                  <div className="text-[10px] text-zinc-600">{s.problem.machine.name} • {s.problem.title}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {isOpen && results && totalResults === 0 && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-black border border-zinc-900 rounded-lg shadow-2xl p-4 z-50">
          <div className="text-center text-[12px] text-zinc-500">No results for &quot;{query}&quot;</div>
        </div>
      )}
    </div>
  )
}
