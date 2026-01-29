import Link from 'next/link'
import { cn } from './utils'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: Array<{
    label: string
    href?: string
    onClick?: () => void
    variant?: 'primary' | 'secondary'
  }>
  className?: string
}

export function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between', className)}>
      <div>
        <h1 className="text-lg font-bold text-zinc-100">{title}</h1>
        {subtitle && <p className="text-[11px] text-zinc-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && (
        <div className="flex items-center gap-2">
          {actions.map((action, i) => {
            const btnClass = cn(
              'px-3 py-1.5 text-[12px] font-medium rounded transition-colors duration-75',
              action.variant === 'primary'
                ? 'text-white bg-sky-600 hover:bg-sky-500 active:bg-sky-700'
                : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950'
            )
            
            if (action.href) {
              return <Link key={i} href={action.href} className={btnClass}>{action.label}</Link>
            }
            return <button key={i} onClick={action.onClick} className={btnClass}>{action.label}</button>
          })}
        </div>
      )}
    </div>
  )
}

interface SectionHeaderProps {
  title: string
  count?: number
  action?: { label: string; href?: string; onClick?: () => void }
  className?: string
}

export function SectionHeader({ title, count, action, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between', className)}>
      <div className="flex items-center gap-2">
        <h2 className="text-[13px] font-semibold text-zinc-200">{title}</h2>
        {count !== undefined && (
          <span className="px-1.5 py-0.5 text-[10px] font-mono text-zinc-500 bg-zinc-900 rounded">{count}</span>
        )}
      </div>
      {action && (
        action.href ? (
          <Link href={action.href} className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors duration-75">
            {action.label} →
          </Link>
        ) : (
          <button onClick={action.onClick} className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors duration-75">
            {action.label}
          </button>
        )
      )}
    </div>
  )
}
