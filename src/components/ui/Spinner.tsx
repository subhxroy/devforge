interface SpinnerProps {
  size?: number
  className?: string
}

export default function Spinner({ size = 16, className = '' }: SpinnerProps): JSX.Element {
  return (
    <svg
      className={`animate-spin text-devforge-text-muted ${className}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="28"
        strokeDashoffset="10"
        strokeLinecap="round"
        opacity={0.3}
      />
    </svg>
  )
}
