import Link from 'next/link'
import { cn } from './utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
  href?: string
  hover?: boolean
}

export function Card({ children, className, padding = 'none', href, hover = false }: CardProps) {
  const paddingStyles = {
    none: '',
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4'
  }
  
  const baseClass = cn(
    'rounded-lg border border-zinc-900 bg-black',
    paddingStyles[padding],
    hover && 'hover:border-zinc-800 hover:bg-zinc-950 transition-colors duration-75',
    className
  )
  
  if (href) {
    return <Link href={href} className={cn(baseClass, 'block')}>{children}</Link>
  }
  
  return <div className={baseClass}>{children}</div>
}

interface CardHeaderProps {
  children: React.ReactNode
  className?: string
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('px-3 py-2.5 border-b border-zinc-900', className)}>
      {children}
    </div>
  )
}

interface CardTitleProps {
  children: React.ReactNode
  className?: string
}

export function CardTitle({ children, className }: CardTitleProps) {
  return (
    <h3 className={cn('text-[13px] font-semibold text-zinc-100', className)}>
      {children}
    </h3>
  )
}

interface CardContentProps {
  children: React.ReactNode
  className?: string
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={cn('p-3', className)}>{children}</div>
}

interface DataRowProps {
  children: React.ReactNode
  href?: string
  onClick?: () => void
  className?: string
}

export function DataRow({ children, href, onClick, className }: DataRowProps) {
  const baseClass = cn(
    'flex items-center gap-3 px-3 py-2.5 hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75 group cursor-pointer',
    'border-b border-zinc-900 last:border-b-0',
    className
  )
  
  if (href) {
    return <Link href={href} className={baseClass}>{children}</Link>
  }
  
  return <div onClick={onClick} className={baseClass}>{children}</div>
}
