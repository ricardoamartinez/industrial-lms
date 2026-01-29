import { cn } from './utils'
import Link from 'next/link'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
type ButtonSize = 'sm' | 'md' | 'lg'

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-sky-500 text-white hover:bg-sky-600 border-sky-600 shadow-lg shadow-sky-500/20',
  secondary: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border-zinc-700',
  ghost: 'bg-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 border-transparent',
  danger: 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/30',
  success: 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
}

interface ButtonBaseProps {
  children: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  disabled?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
}

interface ButtonAsButton extends ButtonBaseProps {
  href?: never
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
}

interface ButtonAsLink extends ButtonBaseProps {
  href: string
  onClick?: never
  type?: never
}

type ButtonProps = ButtonAsButton | ButtonAsLink

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  icon,
  iconPosition = 'left',
  href,
  onClick,
  type = 'button',
}: ButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl border transition-all',
    'focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:ring-offset-2 focus:ring-offset-zinc-950',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    variantStyles[variant],
    sizeStyles[size],
    className
  )

  const content = (
    <>
      {icon && iconPosition === 'left' && icon}
      {children}
      {icon && iconPosition === 'right' && icon}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
    >
      {content}
    </button>
  )
}

// Icon-only button variant
interface IconButtonProps {
  icon: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  disabled?: boolean
  onClick?: () => void
  label: string // For accessibility
}

export function IconButton({
  icon,
  variant = 'ghost',
  size = 'md',
  className,
  disabled,
  onClick,
  label,
}: IconButtonProps) {
  const sizeMap: Record<ButtonSize, string> = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  }

  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center rounded-xl border transition-all',
        'focus:outline-none focus:ring-2 focus:ring-sky-500/40',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeMap[size],
        className
      )}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
    >
      {icon}
    </button>
  )
}
