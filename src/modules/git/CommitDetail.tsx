import { useGitStore } from '../../store/git'

export default function CommitDetail(): JSX.Element {
  const commit = useGitStore((s) => s.selectedCommit)

  if (!commit) {
    return (
      <div className="flex-1 flex items-center justify-center text-devforge-text-muted">
        <div className="text-xs">Select a commit to view details</div>
      </div>
    )
  }

  const date = new Date(commit.timestamp)
  const relative = getRelativeTime(commit.timestamp)

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-4 space-y-3 border-b border-devforge-border">
        {/* Author */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-devforge-elevated flex items-center justify-center">
            <span className="text-xs font-medium text-devforge-text-muted font-mono">
              {commit.authorName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="text-sm text-devforge-text font-medium">{commit.authorName}</div>
            <div className="text-xs text-devforge-text-muted font-mono">{commit.authorEmail}</div>
          </div>
        </div>

        {/* Hash */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-devforge-text-muted">commit</span>
          <span className="text-xs font-mono text-devforge-accent">{commit.hash}</span>
        </div>

        {/* Timestamp */}
        <div className="text-xs text-devforge-text-muted">
          {date.toLocaleString()} ({relative})
        </div>

        {/* Message */}
        <div className="text-sm text-devforge-text leading-relaxed">{commit.message}</div>
      </div>

      {/* Changed files placeholder */}
      <div className="flex-1 p-4">
        <div className="text-xs text-devforge-text-muted font-medium mb-2">Changed Files</div>
        <div className="text-xs text-devforge-text-muted">No file data available</div>
      </div>
    </div>
  )
}

function getRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return `${Math.floor(days / 30)}mo ago`
}
