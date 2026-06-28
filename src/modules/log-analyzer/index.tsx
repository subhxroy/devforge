import { useCallback, useState, useRef } from 'react'
import { FileText, Search, AlertTriangle, Info, Bug, XCircle, ChevronRight } from 'lucide-react'
import { useLogStore } from '../../store/log'
import Spinner from '../../components/ui/Spinner'
import type { LogOpenResult } from '../../../shared/types'
import { extractData, isError } from '../../lib/trpc'

export default function LogAnalyzerModule(): JSX.Element {
  const logResult = useLogStore((s) => s.logResult)
  const filePath = useLogStore((s) => s.filePath)
  const loading = useLogStore((s) => s.loading)
  const setLogResult = useLogStore((s) => s.setLogResult)
  const setFilePath = useLogStore((s) => s.setFilePath)
  const setSearchResults = useLogStore((s) => s.setSearchResults)
  const setLoading = useLogStore((s) => s.setLoading)
  const setError = useLogStore((s) => s.setError)

  const [searchQuery, setSearchQuery] = useState('')
  const [isRegex, setIsRegex] = useState(false)
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [levelFilter, setLevelFilter] = useState<string>('ALL')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openFile = useCallback(async (path?: string) => {
    let targetPath = path
    if (!targetPath && fileInputRef.current) {
      fileInputRef.current.click()
      return
    }
    if (!targetPath) return

    setLoading(true)
    setError(null)
    try {
      const result = await window.devforge.trpc.query('log:open', { filePath: targetPath })
      if (isError(result)) throw new Error(result.error.message)
      const data = extractData<LogOpenResult>(result)
      setLogResult(data)
      setFilePath(targetPath)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSearch = useCallback(async () => {
    if (!filePath || !searchQuery) return
    setLoading(true)
    try {
      const result = await window.devforge.trpc.query('log:search', {
        filePath,
        query: searchQuery,
        isRegex,
        caseSensitive
      })
      if (isError(result)) throw new Error(result.error.message)
      setSearchResults(extractData(result))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [filePath, searchQuery, isRegex, caseSensitive])

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'ERROR': return <XCircle size={12} className="text-red-400" />
      case 'WARN': return <AlertTriangle size={12} className="text-yellow-400" />
      case 'INFO': return <Info size={12} className="text-blue-400" />
      case 'DEBUG': return <Bug size={12} className="text-devforge-text-muted" />
      default: return <ChevronRight size={12} className="text-devforge-text-muted" />
    }
  }

  const entries = levelFilter === 'ALL'
    ? (logResult?.entries || [])
    : (logResult?.entries || []).filter((e) => e.level === levelFilter)

  const stats = logResult ? {
    errors: logResult.entries.filter((e) => e.level === 'ERROR').length,
    warns: logResult.entries.filter((e) => e.level === 'WARN').length,
    infos: logResult.entries.filter((e) => e.level === 'INFO').length,
    debugs: logResult.entries.filter((e) => e.level === 'DEBUG').length
  } : null

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) openFile(f.path)
          }}
        />
        <button onClick={() => openFile()} className="btn-ghost text-xs">
          <FileText size={14} /> Open Log File
        </button>
        {loading && <Spinner size={14} />}
      </div>

      {!logResult ? (
        <div className="flex-1 flex items-center justify-center text-devforge-text-muted">
          <div className="text-center">
            <FileText size={32} className="mx-auto opacity-30 mb-2" />
            <div className="text-sm font-medium mb-1">Log Analyzer</div>
            <div className="text-xs">Open a log file to analyze its contents</div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-4 py-2 border-b border-devforge-border bg-devforge-surface/30">
            <div className="flex items-center gap-4 mb-2">
              <span className="text-xs text-devforge-text-muted">{filePath}</span>
              <span className="text-xs text-devforge-text-muted">{logResult.totalLines} lines</span>
              <span className="text-xs text-devforge-text-muted">{formatFileSize(logResult.size)}</span>
            </div>
            {stats && (
              <div className="flex gap-3">
                <span className="text-xs text-red-400">{stats.errors} errors</span>
                <span className="text-xs text-yellow-400">{stats.warns} warnings</span>
                <span className="text-xs text-blue-400">{stats.infos} info</span>
                <span className="text-xs text-devforge-text-muted">{stats.debugs} debug</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 px-4 py-2 border-b border-devforge-border">
            <div className="flex-1 flex gap-2">
              <input
                className="flex-1 bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search log entries..."
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
              />
              <button onClick={handleSearch} className="btn-ghost text-xs" disabled={!searchQuery}>
                <Search size={14} /> Search
              </button>
            </div>
            <div className="flex gap-2 items-center">
              <label className="flex items-center gap-1 text-[10px] text-devforge-text-muted cursor-pointer">
                <input type="checkbox" checked={isRegex} onChange={(e) => setIsRegex(e.target.checked)} className="accent-blue-500" />
                Regex
              </label>
              <label className="flex items-center gap-1 text-[10px] text-devforge-text-muted cursor-pointer">
                <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-blue-500" />
                Case
              </label>
            </div>
            <select
              className="bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-[10px] text-devforge-text"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="ALL">All Levels</option>
              <option value="ERROR">ERROR</option>
              <option value="WARN">WARN</option>
              <option value="INFO">INFO</option>
              <option value="DEBUG">DEBUG</option>
            </select>
          </div>

          <div className="flex-1 overflow-auto">
            <div className="space-y-0">
              {entries.map((entry) => (
                <div
                  key={entry.lineNumber}
                  className={`flex items-start gap-3 px-4 py-1.5 text-xs border-b border-devforge-border/30 hover:bg-devforge-hover/50 ${
                    entry.level === 'ERROR' ? 'bg-red-900/5' :
                    entry.level === 'WARN' ? 'bg-yellow-900/5' : ''
                  }`}
                >
                  <span className="text-devforge-text-muted w-12 flex-shrink-0 text-right font-mono">{entry.lineNumber}</span>
                  {getLevelIcon(entry.level)}
                  {entry.timestamp && (
                    <span className="text-devforge-text-muted font-mono flex-shrink-0">{entry.timestamp}</span>
                  )}
                  <span className="text-devforge-text flex-1 font-mono break-all">{entry.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
