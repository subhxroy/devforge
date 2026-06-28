import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'

interface DropdownOption {
  label: string
  value: string
}

interface DropdownProps {
  options: DropdownOption[]
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  className?: string
}

export default function Dropdown({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  className = ''
}: DropdownProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent): void {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selected = options.find((o) => o.value === value)

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm
                   bg-devforge-bg border border-devforge-border
                   text-devforge-text hover:border-devforge-text-muted
                   transition-colors duration-75 cursor-pointer min-w-[120px]"
      >
        <span className="flex-1 text-left">{selected?.label || placeholder}</span>
        <ChevronDown size={14} className="text-devforge-text-muted" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-full bg-devforge-elevated
                        border border-devforge-border rounded-md shadow-lg z-50 py-1">
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => {
                onChange?.(option.value)
                setOpen(false)
              }}
              className={`px-3 py-1.5 text-sm cursor-pointer transition-colors duration-75
                          ${value === option.value
                            ? 'bg-devforge-surface text-devforge-text'
                            : 'text-devforge-text-secondary hover:bg-devforge-surface hover:text-devforge-text'
                          }`}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
