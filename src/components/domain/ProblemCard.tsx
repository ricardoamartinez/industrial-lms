'use client'

import Link from 'next/link'
import { cn, StatusBadge, SeverityBadge, formatRelativeTime } from '@/components/ui'

interface ProblemCardProps {
  id: string
  title: string
  description?: string
  severity: string
  status: string
  machine: {
    id: string
    name: string
  }
  solutionCount: number
  createdAt: Date | string
  className?: string
}

export function ProblemCard({
  id,
  title,
  description,
  severity,
  status,
  machine,
  solutionCount,
  createdAt,
  className,
}: ProblemCardProps) {
  return (
    <Link
      href={`/app/problems/${id}`}
      className={cn(
        'group block rounded-lg border border-zinc-900 bg-black p-3',
        'transition-colors duration-75 hover:border-zinc-800 hover:bg-zinc-950',
        className
      )}
    >
      <div className="flex items-start gap-3">
        {/* Status indicator */}
        <div className="pt-0.5">
          <StatusBadge status={status} />
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[13px] font-medium text-zinc-200 group-hover:text-sky-400 transition-colors truncate">
              {title}
            </h3>
            <SeverityBadge severity={severity} />
          </div>
          
          {description && (
            <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2">
              {description}
            </p>
          )}
          
          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-zinc-500">
            <span>{machine.name}</span>
            <span>•</span>
            <span>{formatRelativeTime(createdAt)}</span>
          </div>
        </div>
        
        {/* Solution count */}
        {solutionCount > 0 ? (
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-medium">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            {solutionCount}
          </div>
        ) : (
          <span className="text-[10px] text-zinc-600">—</span>
        )}
      </div>
    </Link>
  )
}

// Compact problem row
interface ProblemRowProps {
  id: string
  title: string
  severity: string
  status: string
  machineName: string
  solutionCount: number
  className?: string
}

export function ProblemRow({
  id,
  title,
  severity,
  status,
  machineName,
  solutionCount,
  className,
}: ProblemRowProps) {
  return (
    <Link
      href={`/app/problems/${id}`}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-md',
        'transition-colors duration-75 hover:bg-zinc-950 active:bg-zinc-900',
        className
      )}
    >
      <StatusBadge status={status} />
      
      <div className="flex-1 min-w-0">
        <span className="text-[12px] text-zinc-200 truncate block">{title}</span>
        <span className="text-[10px] text-zinc-500">{machineName}</span>
      </div>
      
      <SeverityBadge severity={severity} />
      
      {solutionCount > 0 && (
        <span className="text-[10px] text-emerald-400 font-medium">
          {solutionCount} fix{solutionCount !== 1 ? 'es' : ''}
        </span>
      )}
    </Link>
  )
}
