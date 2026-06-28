import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?: 'error' | 'warn' | 'info' | 'debug' | 'default'
  className?: string
}

const VARIANT_COLORS: Record<string, string> = {
  error: 'bg-level-error/10 text-level-error',
  warn: 'bg-level-warn/10 text-level-warn',
  info: 'bg-devforge-accent-dim text-devforge-accent',
  debug: 'bg-devforge-border text-devforge-text-muted',
  default: 'bg-devforge-surface text-devforge-text-secondary'
}

export default function Badge({
  children,
  variant = 'default',
  className = ''
}: BadgeProps): JSX.Element {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-2xs font-medium font-mono
                  ${VARIANT_COLORS[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
