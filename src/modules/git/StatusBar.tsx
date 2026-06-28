import { useGitStore } from '../../store/git'

export default function StatusBar(): JSX.Element | null {
  const status = useGitStore((s) => s.status)
  const repoPath = useGitStore((s) => s.repoPath)

  if (!repoPath) return null

  const parts: string[] = []
  if (status) {
    if (status.staged.length > 0) parts.push(`${status.staged.length} staged`)
    if (status.unstaged.length > 0) parts.push(`${status.unstaged.length} modified`)
    if (status.untracked.length > 0) parts.push(`${status.untracked.length} untracked`)
  }

  return (
    <div className="h-8 flex items-center px-4 border-t border-devforge-border bg-devforge-surface">
      <div className="flex-1" />
      {parts.length > 0 && (
        <div className="flex items-center gap-3 text-xs text-devforge-text-muted font-mono">
          {parts.map((part, i) => (
            <span key={i}>{part}</span>
          ))}
        </div>
      )}
    </div>
  )
}
