import { cn } from './utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  size?: 'sm' | 'md'
  className?: string
}

const variants = {
  default: 'bg-zinc-900 text-zinc-400',
  success: 'bg-emerald-500/15 text-emerald-400',
  warning: 'bg-amber-500/15 text-amber-400',
  danger: 'bg-red-500/15 text-red-400',
  info: 'bg-sky-500/15 text-sky-400',
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center font-medium rounded',
      variants[variant],
      size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[11px]',
      className
    )}>
      {children}
    </span>
  )
}

interface StatusBadgeProps {
  status: string
  showLabel?: boolean
  size?: 'sm' | 'md'
}

const statusColors: Record<string, string> = {
  operational: 'bg-emerald-500',
  maintenance: 'bg-amber-500',
  offline: 'bg-red-500',
  open: 'bg-red-500',
  in_progress: 'bg-amber-500',
  resolved: 'bg-emerald-500',
}

const statusLabels: Record<string, string> = {
  operational: 'Online',
  maintenance: 'Maint',
  offline: 'Offline',
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

export function StatusBadge({ status, showLabel = false, size = 'sm' }: StatusBadgeProps) {
  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'
  
  if (!showLabel) {
    return (
      <span className={cn('rounded-full flex-shrink-0', dotSize, statusColors[status] || 'bg-zinc-500')} />
    )
  }
  
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium',
      status === 'operational' || status === 'resolved' ? 'bg-emerald-500/15 text-emerald-400' :
      status === 'maintenance' || status === 'in_progress' ? 'bg-amber-500/15 text-amber-400' :
      'bg-red-500/15 text-red-400'
    )}>
      <span className={cn('rounded-full', dotSize, statusColors[status] || 'bg-zinc-500')} />
      {statusLabels[status] || status}
    </span>
  )
}

interface SeverityBadgeProps {
  severity: string
}

const severityStyles: Record<string, string> = {
  critical: 'bg-red-500/15 text-red-400',
  high: 'bg-orange-500/15 text-orange-400',
  medium: 'bg-yellow-500/15 text-yellow-400',
  low: 'bg-blue-500/15 text-blue-400',
}

const severityLabels: Record<string, string> = {
  critical: 'CRIT',
  high: 'HIGH',
  medium: 'MED',
  low: 'LOW',
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <span className={cn(
      'px-1.5 py-0.5 text-[9px] font-bold rounded',
      severityStyles[severity] || severityStyles.medium
    )}>
      {severityLabels[severity] || severity.toUpperCase()}
    </span>
  )
}

interface CountBadgeProps {
  count: number
  variant?: 'default' | 'danger'
}

export function CountBadge({ count, variant = 'default' }: CountBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded',
      variant === 'danger' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'
    )}>
      {count}
    </span>
  )
}
