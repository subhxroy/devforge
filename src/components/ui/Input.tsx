import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export default function Input({ label, className = '', ...props }: InputProps): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs text-devforge-text-muted font-medium">{label}</label>
      )}
      <input
        className={`bg-devforge-bg border border-devforge-border rounded-md px-3 py-2
                    text-sm text-devforge-text placeholder-devforge-text-muted
                    outline-none focus:border-devforge-accent/50 transition-colors duration-75
                    ${className}`}
        {...props}
      />
    </div>
  )
}
