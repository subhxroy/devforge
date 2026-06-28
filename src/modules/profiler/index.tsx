import { useCallback, useEffect, useRef } from 'react'
import { Cpu, MemoryStick, Network, Play, Square } from 'lucide-react'
import { usePerfStore } from '../../store/perf'
import Spinner from '../../components/ui/Spinner'
import type { SystemStats } from '../../../shared/types'
import { extractData, isError } from '../../lib/trpc'

export default function ProfilerModule(): JSX.Element {
  const stats = usePerfStore((s) => s.stats)
  const history = usePerfStore((s) => s.history)
  const monitoring = usePerfStore((s) => s.monitoring)
  const loading = usePerfStore((s) => s.loading)
  const setStats = usePerfStore((s) => s.setStats)
  const addHistory = usePerfStore((s) => s.addHistory)
  const setMonitoring = usePerfStore((s) => s.setMonitoring)
  const setError = usePerfStore((s) => s.setError)

  const intervalRef = useRef<number | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      const result = await window.devforge.trpc.query('perf:get-system-stats', null)
      if (isError(result)) throw new Error(result.error.message)
      const data = extractData<SystemStats>(result)
      setStats(data)
      if (monitoring) addHistory(data)
    } catch (err) {
      setError((err as Error).message)
    }
  }, [monitoring])

  useEffect(() => {
    fetchStats()
    return () => {}
  }, [])

  const toggleMonitoring = () => {
    if (monitoring) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setMonitoring(false)
    } else {
      setMonitoring(true)
      intervalRef.current = window.setInterval(fetchStats, 2000)
    }
  }

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
  }

  const formatSpeed = (bytesPerSec: number) => {
    if (bytesPerSec < 1024) return `${bytesPerSec} B/s`
    if (bytesPerSec < 1024 * 1024) return `${(bytesPerSec / 1024).toFixed(1)} KB/s`
    return `${(bytesPerSec / (1024 * 1024)).toFixed(1)} MB/s`
  }

  const cpuHistory = history.map((h, i) => ({ x: i, y: h.cpu.overall }))
  const memHistory = history.map((h, i) => ({ x: i, y: ((h.memory.used / h.memory.total) * 100).toFixed(1) }))

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <button
          onClick={toggleMonitoring}
          className={`text-xs ${monitoring ? 'btn-danger' : 'btn-primary'}`}
          disabled={loading}
        >
          {monitoring ? <Square size={14} /> : <Play size={14} />}
          {monitoring ? 'Stop Monitor' : 'Start Monitor'}
        </button>
        {loading && <Spinner size={14} />}
      </div>

      {loading && !stats ? (
        <div className="flex-1 flex items-center justify-center"><Spinner size={20} /></div>
      ) : stats ? (
        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-devforge-bg/50 rounded-lg p-4 border border-devforge-border">
              <div className="flex items-center gap-2 text-devforge-text-muted text-xs mb-2">
                <Cpu size={16} /> CPU Usage
              </div>
              <div className="text-2xl font-semibold text-devforge-text">{stats.cpu.overall}%</div>
              <div className="mt-2 h-2 bg-devforge-bg rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${stats.cpu.overall}%` }} />
              </div>
            </div>

            <div className="bg-devforge-bg/50 rounded-lg p-4 border border-devforge-border">
              <div className="flex items-center gap-2 text-devforge-text-muted text-xs mb-2">
                <MemoryStick size={16} /> Memory
              </div>
              <div className="text-2xl font-semibold text-devforge-text">
                {formatBytes(stats.memory.used)}
              </div>
              <div className="text-xs text-devforge-text-muted mt-1">of {formatBytes(stats.memory.total)}</div>
              <div className="mt-2 h-2 bg-devforge-bg rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${(stats.memory.used / stats.memory.total) * 100}%` }} />
              </div>
            </div>

            <div className="bg-devforge-bg/50 rounded-lg p-4 border border-devforge-border">
              <div className="flex items-center gap-2 text-devforge-text-muted text-xs mb-2">
                <Network size={16} /> Network
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-devforge-text-muted">↓ Download</span>
                  <span className="text-devforge-text font-mono">{formatSpeed(stats.network.download)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-devforge-text-muted">↑ Upload</span>
                  <span className="text-devforge-text font-mono">{formatSpeed(stats.network.upload)}</span>
                </div>
              </div>
            </div>
          </div>

          {monitoring && history.length > 1 && (
            <>
              <div>
                <div className="text-sm font-medium text-devforge-text mb-2">CPU History (last {history.length} samples)</div>
                <div className="bg-devforge-bg/50 rounded-lg p-4 border border-devforge-border">
                  <MiniChart data={cpuHistory} color="#3B82F6" height={100} />
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-devforge-text mb-2">Memory History</div>
                <div className="bg-devforge-bg/50 rounded-lg p-4 border border-devforge-border">
                  <MiniChart data={memHistory} color="#22C55E" height={100} />
                </div>
              </div>
            </>
          )}

          <div>
            <div className="text-sm font-medium text-devforge-text mb-3">Per-Core CPU</div>
            <div className="grid grid-cols-4 gap-2">
              {stats.cpu.cores.map((load, i) => (
                <div key={i} className="bg-devforge-bg/50 rounded p-3 border border-devforge-border text-center">
                  <div className="text-[10px] text-devforge-text-muted mb-1">Core {i}</div>
                  <div className="text-lg font-semibold text-devforge-text">{load}%</div>
                  <div className="mt-1 h-1.5 bg-devforge-bg rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${load}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-devforge-text-muted text-xs">
          Collecting system statistics...
        </div>
      )}
    </div>
  )
}

function MiniChart({ data, color, height }: { data: Array<{ x: number; y: string | number }>; color: string; height: number }): JSX.Element {
  const values = data.map((d) => Number(d.y))
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = max - min || 1
  const w = data.length * 4

  const points = data.map((d, i) => {
    const x = i * 4
    const y = height - ((Number(d.y) - min) / range) * (height - 8) - 4
    return `${x},${y}`
  }).join(' ')

  return (
    <svg width="100%" height={height} className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={points} />
      <line x1="0" y1={height - 4} x2={w} y2={height - 4} stroke="currentColor" className="text-devforge-border" strokeWidth="1" />
    </svg>
  )
}
