import Link from 'next/link'
import { cn } from './utils'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: { label: string; href?: string; onClick?: () => void }
  variant?: 'default' | 'success'
  size?: 'sm' | 'md'
  className?: string
}

export function EmptyState({ icon, title, description, action, variant = 'default', size = 'md', className }: EmptyStateProps) {
  const iconBg = variant === 'success' ? 'bg-emerald-500/10' : 'bg-zinc-900'
  const iconColor = variant === 'success' ? 'text-emerald-400' : 'text-zinc-500'
  return (
    <div className={cn(
      'rounded-lg border border-zinc-900 bg-black text-center',
      size === 'sm' ? 'p-4' : 'p-6',
      className
    )}>
      {icon && (
        <div className={cn(
          'mx-auto mb-3 flex items-center justify-center rounded-lg',
          size === 'sm' ? 'w-10 h-10' : 'w-12 h-12',
          iconBg
        )}>
          <div className={iconColor}>{icon}</div>
        </div>
      )}
      
      <h3 className={cn('font-medium text-zinc-200', size === 'sm' ? 'text-[13px]' : 'text-sm')}>{title}</h3>
      
      {description && (
        <p className={cn('text-zinc-500 mt-1', size === 'sm' ? 'text-[11px]' : 'text-xs')}>{description}</p>
      )}
      
      {action && (
        <div className="mt-3">
          {action.href ? (
            <Link href={action.href} className="text-[11px] font-medium text-sky-400 hover:text-sky-300 transition-colors duration-75">
              {action.label} →
            </Link>
          ) : (
            <button onClick={action.onClick} className="text-[11px] font-medium text-sky-400 hover:text-sky-300 transition-colors duration-75">
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
