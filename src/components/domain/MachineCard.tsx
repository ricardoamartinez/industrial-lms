'use client'

import Link from 'next/link'
import { cn, MachineAvatar, StatusBadge } from '@/components/ui'

interface MachineCardProps {
  id: string
  name: string
  manufacturer?: string | null
  model?: string | null
  location?: string | null
  imageUrl?: string | null
  status: string
  problemCounts?: {
    critical: number
    high: number
    medium: number
    low: number
    total: number
  }
  className?: string
}

export function MachineCard({
  id,
  name,
  manufacturer,
  model,
  location,
  imageUrl,
  status,
  problemCounts,
  className,
}: MachineCardProps) {
  const hasIssues = problemCounts && problemCounts.total > 0

  return (
    <Link
      href={`/app/machines/${id}`}
      className={cn(
        'group block rounded-lg border border-zinc-900 bg-black overflow-hidden',
        'transition-colors duration-75 hover:border-zinc-800 hover:bg-zinc-950',
        className
      )}
    >
      {/* Image Section */}
      <div className="aspect-[16/10] bg-zinc-950 relative overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-12 h-12 text-zinc-800" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
            </svg>
          </div>
        )}
        
        {/* Status indicator */}
        <div className="absolute top-2 right-2">
          <StatusBadge status={status} showLabel size="md" />
        </div>
        
        {/* Issue count badges */}
        {hasIssues && (
          <div className="absolute bottom-2 left-2 flex gap-1">
            {problemCounts.critical > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded bg-red-500/20 text-red-400 text-[10px] font-bold flex items-center justify-center">
                {problemCounts.critical}
              </span>
            )}
            {problemCounts.high > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded bg-orange-500/20 text-orange-400 text-[10px] font-bold flex items-center justify-center">
                {problemCounts.high}
              </span>
            )}
          </div>
        )}
      </div>
      
      {/* Content Section */}
      <div className="p-3">
        <h3 className="text-[13px] font-semibold text-zinc-100 group-hover:text-sky-400 transition-colors truncate">
          {name}
        </h3>
        
        {(manufacturer || model) && (
          <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
            {[manufacturer, model].filter(Boolean).join(' • ')}
          </p>
        )}
        
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-900">
          {location ? (
            <div className="flex items-center gap-1 text-[10px] text-zinc-500">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <span className="truncate max-w-[80px]">{location}</span>
            </div>
          ) : (
            <span className="text-[10px] text-zinc-600">—</span>
          )}
          
          {hasIssues && (
            <div className="flex items-center gap-1 text-[10px] text-zinc-500">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <span>{problemCounts.total} issue{problemCounts.total !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

// Compact inline machine display
interface MachineInlineProps {
  name: string
  imageUrl?: string | null
  status?: string
  className?: string
}

export function MachineInline({ name, imageUrl, status, className }: MachineInlineProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <MachineAvatar src={imageUrl} name={name} size="sm" />
      <span className="text-[12px] text-zinc-300 truncate">{name}</span>
      {status && <StatusBadge status={status} />}
    </div>
  )
}
