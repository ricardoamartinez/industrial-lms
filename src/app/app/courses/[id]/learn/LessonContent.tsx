'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface LessonContentProps {
  lessonId: string
  content: string
  isCompleted: boolean
}

// Simple markdown-like rendering
function renderContent(content: string) {
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let inCodeBlock = false
  let codeContent: string[] = []
  let inTable = false
  let tableRows: string[][] = []
  let listItems: string[] = []
  let listType: 'ul' | 'ol' | null = null

  const flushList = () => {
    if (listItems.length > 0 && listType) {
      const ListTag = listType === 'ol' ? 'ol' : 'ul'
      elements.push(
        <ListTag key={elements.length} className={`my-3 ${listType === 'ol' ? 'list-decimal' : 'list-disc'} list-inside space-y-1 text-[12px] text-zinc-400`}>
          {listItems.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: formatInline(item) }} />
          ))}
        </ListTag>
      )
      listItems = []
      listType = null
    }
  }

  const flushTable = () => {
    if (tableRows.length > 0) {
      elements.push(
        <div key={elements.length} className="my-4 overflow-x-auto">
          <table className="w-full text-[11px] border border-zinc-800">
            <thead>
              <tr className="bg-zinc-900/50">
                {tableRows[0].map((cell, i) => (
                  <th key={i} className="px-3 py-2 text-left font-medium text-zinc-300 border-b border-zinc-800">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.slice(1).filter(row => !row[0].startsWith('---')).map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-zinc-900 last:border-0">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-3 py-2 text-zinc-400">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      tableRows = []
      inTable = false
    }
  }

  const formatInline = (text: string) => {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-zinc-200 font-medium">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code class="px-1 py-0.5 bg-zinc-900 rounded text-[11px] text-sky-400">$1</code>')
      .replace(/❌/g, '<span class="text-red-400">❌</span>')
      .replace(/✅/g, '<span class="text-emerald-400">✅</span>')
  }

  lines.forEach((line, index) => {
    // Code blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre key={elements.length} className="my-4 p-4 bg-zinc-950 border border-zinc-900 rounded-lg overflow-x-auto">
            <code className="text-[11px] text-zinc-300">{codeContent.join('\n')}</code>
          </pre>
        )
        codeContent = []
        inCodeBlock = false
      } else {
        flushList()
        flushTable()
        inCodeBlock = true
      }
      return
    }

    if (inCodeBlock) {
      codeContent.push(line)
      return
    }

    // Tables
    if (line.includes('|') && line.trim().startsWith('|')) {
      flushList()
      if (!inTable) inTable = true
      const cells = line.split('|').filter(c => c.trim()).map(c => c.trim())
      tableRows.push(cells)
      return
    } else if (inTable) {
      flushTable()
    }

    // Empty lines
    if (line.trim() === '') {
      flushList()
      return
    }

    // Headers
    if (line.startsWith('# ')) {
      flushList()
      elements.push(
        <h1 key={elements.length} className="text-xl font-semibold text-zinc-100 mt-6 mb-3">
          {line.substring(2)}
        </h1>
      )
      return
    }

    if (line.startsWith('## ')) {
      flushList()
      elements.push(
        <h2 key={elements.length} className="text-lg font-semibold text-zinc-200 mt-5 mb-2">
          {line.substring(3)}
        </h2>
      )
      return
    }

    if (line.startsWith('### ')) {
      flushList()
      elements.push(
        <h3 key={elements.length} className="text-[14px] font-semibold text-zinc-300 mt-4 mb-2">
          {line.substring(4)}
        </h3>
      )
      return
    }

    // Blockquotes
    if (line.startsWith('> ')) {
      flushList()
      elements.push(
        <blockquote 
          key={elements.length} 
          className="my-4 pl-4 border-l-2 border-sky-500/50 text-[12px] text-zinc-400 italic"
          dangerouslySetInnerHTML={{ __html: formatInline(line.substring(2)) }}
        />
      )
      return
    }

    // Unordered lists
    if (line.match(/^[-*] /)) {
      if (listType !== 'ul') {
        flushList()
        listType = 'ul'
      }
      listItems.push(line.substring(2))
      return
    }

    // Ordered lists
    if (line.match(/^\d+\. /)) {
      if (listType !== 'ol') {
        flushList()
        listType = 'ol'
      }
      listItems.push(line.replace(/^\d+\. /, ''))
      return
    }

    // Regular paragraphs
    flushList()
    elements.push(
      <p 
        key={elements.length} 
        className="my-3 text-[12px] text-zinc-400 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: formatInline(line) }}
      />
    )
  })

  flushList()
  flushTable()

  return elements
}

export function LessonContent({ lessonId, content, isCompleted }: LessonContentProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleMarkComplete = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/courses/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, completed: true }),
      })
      
      if (res.ok) {
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to mark complete:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Content */}
      <div className="p-6 bg-zinc-950/50 border border-zinc-900 rounded-lg">
        <div className="prose prose-invert max-w-none">
          {renderContent(content)}
        </div>
      </div>

      {/* Mark Complete Button */}
      {!isCompleted && (
        <div className="flex justify-center pt-4">
          <button
            onClick={handleMarkComplete}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 text-[12px] font-medium text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:cursor-not-allowed rounded-lg transition-colors duration-75"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Mark as Complete
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
