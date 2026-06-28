import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
}

export default function Button({
  variant = 'ghost',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps): JSX.Element {
  const base = 'inline-flex items-center gap-2 rounded-md font-medium transition-all duration-75 cursor-pointer select-none'

  const variants = {
    primary: 'bg-devforge-accent text-devforge-bg hover:brightness-110',
    ghost: 'text-devforge-text-secondary hover:text-devforge-text hover:bg-devforge-surface',
    danger: 'text-level-error hover:bg-devforge-surface'
  }

  const sizes = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-4 py-2 text-sm'
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
