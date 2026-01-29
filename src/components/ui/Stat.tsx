import Link from 'next/link'
import { cn } from './utils'

interface StatProps {
  label: string
  value: string | number
  change?: { value: string; positive: boolean }
  icon?: React.ReactNode
  href?: string
  variant?: 'default' | 'sky' | 'emerald' | 'amber' | 'red' | 'violet' | 'indigo'
  compact?: boolean
}

const variantStyles = {
  default: 'border-zinc-900 bg-black',
  sky: 'border-sky-500/20 bg-sky-500/5',
  emerald: 'border-emerald-500/20 bg-emerald-500/5',
  amber: 'border-amber-500/20 bg-amber-500/5',
  red: 'border-red-500/20 bg-red-500/5',
  violet: 'border-violet-500/20 bg-violet-500/5',
  indigo: 'border-indigo-500/20 bg-indigo-500/5',
}

const valueColors = {
  default: 'text-zinc-100',
  sky: 'text-sky-400',
  emerald: 'text-emerald-400',
  amber: 'text-amber-400',
  red: 'text-red-400',
  violet: 'text-violet-400',
  indigo: 'text-indigo-400',
}

const iconColors = {
  default: 'text-zinc-500 bg-zinc-900',
  sky: 'text-sky-400 bg-sky-500/10',
  emerald: 'text-emerald-400 bg-emerald-500/10',
  amber: 'text-amber-400 bg-amber-500/10',
  red: 'text-red-400 bg-red-500/10',
  violet: 'text-violet-400 bg-violet-500/10',
  indigo: 'text-indigo-400 bg-indigo-500/10',
}

export function Stat({ label, value, change, icon, href, variant = 'default', compact = false }: StatProps) {
  const content = (
    <div className={cn(
      'rounded-lg border transition-colors duration-75',
      variantStyles[variant],
      href && 'hover:border-zinc-800 cursor-pointer',
      compact ? 'p-3' : 'p-4'
    )}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className={cn('rounded-md flex items-center justify-center', iconColors[variant], compact ? 'w-8 h-8' : 'w-10 h-10')}>
            {icon}
          </div>
        )}
        <div>
          <div className={cn('font-bold font-mono', valueColors[variant], compact ? 'text-xl' : 'text-2xl')}>
            {value}
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('text-zinc-500', compact ? 'text-[10px]' : 'text-[11px]')}>{label}</span>
            {change && (
              <span className={cn('text-[10px]', change.positive ? 'text-emerald-400' : 'text-red-400')}>
                {change.value}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
  
  if (href) {
    return <Link href={href}>{content}</Link>
  }
  
  return content
}

interface MiniStatProps {
  label: string
  value: string | number
  className?: string
}

export function MiniStat({ label, value, className }: MiniStatProps) {
  return (
    <div className={cn('rounded-md bg-zinc-950 p-2', className)}>
      <div className="text-[9px] text-zinc-600 uppercase tracking-wider">{label}</div>
      <div className="text-[12px] font-medium text-zinc-200 font-mono">{value}</div>
    </div>
  )
}
