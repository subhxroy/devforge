import { useRef, useEffect, useMemo } from 'react'
import { useGitStore } from '../../store/git'

const LANE_COLORS = [
  '#E8F4FD', '#8FB8D6', '#6A9BC7', '#4A7FA8',
  '#3D6B8E', '#2D5A7B', '#1E4A68', '#123B56'
]

const COMMIT_HEIGHT = 32
const LANE_WIDTH = 24
const LEFT_MARGIN = 16

export default function CommitGraph(): JSX.Element {
  const scrollRef = useRef<HTMLDivElement>(null)
  const commits = useGitStore((s) => s.commits)
  const selectedCommit = useGitStore((s) => s.selectedCommit)
  const setSelectedCommit = useGitStore((s) => s.setSelectedCommit)

  const { lanes, graphWidth } = useMemo(() => {
    const laneCount = Math.min(commits.length, 8)
    const w = LANE_WIDTH * laneCount + LEFT_MARGIN * 2
            return { lanes: laneCount, graphWidth: w }
  }, [commits.length])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [commits])

  if (commits.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-devforge-text-muted">
        <div className="text-xs">No commits found</div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto" ref={scrollRef}>
      <div className="flex" style={{ minHeight: commits.length * COMMIT_HEIGHT }}>
        {/* SVG Graph */}
        <svg width={graphWidth} height={commits.length * COMMIT_HEIGHT} className="flex-shrink-0">
          {commits.map((commit, idx) => {
            const y = idx * COMMIT_HEIGHT + COMMIT_HEIGHT / 2
            const lane = idx % Math.max(lanes, 1)
            const x = LEFT_MARGIN + lane * LANE_WIDTH + LANE_WIDTH / 2

            return (
              <g key={commit.hash}>
                {/* Line to parent */}
                {idx < commits.length - 1 && (
                  <line
                    x1={x}
                    y1={y}
                    x2={x}
                    y2={y - COMMIT_HEIGHT}
                    stroke={LANE_COLORS[lane % LANE_COLORS.length]}
                    strokeWidth={1.5}
                    opacity={0.4}
                  />
                )}

                {/* Commit dot */}
                <circle
                  cx={x}
                  cy={y}
                  r={5}
                  fill={selectedCommit?.hash === commit.hash ? '#E8F4FD' : '#1A1A1A'}
                  stroke={selectedCommit?.hash === commit.hash ? '#E8F4FD' : LANE_COLORS[lane % LANE_COLORS.length]}
                  strokeWidth={2}
                  style={{ cursor: 'pointer', transition: 'all 0.12s ease' }}
                  onClick={() => setSelectedCommit(commit)}
                />

                {/* Glow for selected */}
                {selectedCommit?.hash === commit.hash && (
                  <circle
                    cx={x}
                    cy={y}
                    r={8}
                    fill="none"
                    stroke="rgba(232,244,253,0.2)"
                    strokeWidth={2}
                  />
                )}
              </g>
            )
          })}
        </svg>

        {/* Commit List */}
        <div className="flex-1 min-w-0">
          {commits.map((commit) => {
            const isSelected = selectedCommit?.hash === commit.hash
            const date = new Date(commit.timestamp)

            return (
              <div
                key={commit.hash}
                onClick={() => setSelectedCommit(commit)}
                className={`flex items-center gap-3 px-3 cursor-pointer transition-colors duration-75
                  ${isSelected ? 'bg-devforge-surface' : 'hover:bg-devforge-surface/50'}`}
                style={{ height: COMMIT_HEIGHT }}
              >
                {/* Avatar */}
                <div className="w-5 h-5 rounded-full bg-devforge-elevated flex items-center justify-center flex-shrink-0">
                  <span className="text-[10px] font-medium text-devforge-text-muted font-mono">
                    {commit.authorName.charAt(0)}
                  </span>
                </div>

                {/* Message */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-devforge-text truncate">
                    {commit.message}
                  </div>
                </div>

                {/* Hash */}
                <div className="text-xs font-mono text-devforge-text-muted flex-shrink-0 w-16 text-right">
                  {commit.hash.substring(0, 7)}
                </div>

                {/* Time */}
                <div className="text-xs text-devforge-text-muted flex-shrink-0 w-16 text-right">
                  {formatTime(date)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function formatTime(date: Date): string {
  const now = Date.now()
  const diff = now - date.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}
