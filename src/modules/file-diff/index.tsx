import { useCallback, useState } from 'react'
import { FileCode, ArrowRightLeft, FileSearch, Layers } from 'lucide-react'
import { useDiffStore } from '../../store/diff'
import Tabs from '../../components/ui/Tabs'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'

const DIFF_TABS = [
  { id: 'files', label: 'Files' },
  { id: 'dirs', label: 'Directories' }
]

export default function FileDiffModule(): JSX.Element {
  const leftPath = useDiffStore((s) => s.leftPath)
  const rightPath = useDiffStore((s) => s.rightPath)
  const diffContent = useDiffStore((s) => s.diffContent)
  const dirComparison = useDiffStore((s) => s.dirComparison)
  const loading = useDiffStore((s) => s.loading)
  const error = useDiffStore((s) => s.error)
  const setLeftPath = useDiffStore((s) => s.setLeftPath)
  const setRightPath = useDiffStore((s) => s.setRightPath)
  const setDiffContent = useDiffStore((s) => s.setDiffContent)
  const setDirComparison = useDiffStore((s) => s.setDirComparison)
  const setLoading = useDiffStore((s) => s.setLoading)
  const setError = useDiffStore((s) => s.setError)

  const [activeTab, setActiveTab] = useState('files')
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false)
  const pickFile = async (side: 'left' | 'right') => {
    try {
      const result = await window.devforge.trpc.query('dialog:open-file', null)
      if (result) {
        const path = extractData<string>(result)
        if (side === 'left') setLeftPath(path)
        else setRightPath(path)
      }
    } catch {}
  }

  const compare = useCallback(async () => {
    if (!leftPath || !rightPath) return
    setLoading(true)
    setError(null)
    try {
      if (activeTab === 'files') {
        const result = await window.devforge.trpc.query('diff:compare-files', { leftPath, rightPath, ignoreWhitespace })
        if (isError(result)) throw new Error(result.error.message)
        setDiffContent(extractData(result))
      } else {
        const result = await window.devforge.trpc.query('diff:compare-dirs', { leftPath, rightPath })
        if (isError(result)) throw new Error(result.error.message)
        setDirComparison(extractData(result))
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [leftPath, rightPath, activeTab, ignoreWhitespace])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'added': return 'text-green-400'
      case 'removed': return 'text-red-400'
      case 'modified': return 'text-yellow-400'
      case 'identical': return 'text-devforge-text-muted'
      default: return ''
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <Tabs tabs={DIFF_TABS} activeTab={activeTab} onChange={setActiveTab} />
        <div className="flex-1" />
        <label className="flex items-center gap-1.5 text-[10px] text-devforge-text-muted cursor-pointer">
          <input type="checkbox" checked={ignoreWhitespace} onChange={(e) => setIgnoreWhitespace(e.target.checked)} className="accent-blue-500" />
          Ignore whitespace
        </label>
        <button onClick={compare} className="btn-primary text-xs" disabled={!leftPath || !rightPath || loading}>
          <ArrowRightLeft size={14} /> Compare
        </button>
      </div>

      <div className="p-3 border-b border-devforge-border">
        <div className="flex gap-3 items-center">
          <div className="flex-1 flex items-center gap-2">
            <button onClick={() => pickFile('left')} className="btn-ghost text-xs">
              <FileSearch size={12} /> Browse
            </button>
            <input
              className="flex-1 bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
              value={leftPath || ''}
              onChange={(e) => setLeftPath(e.target.value || null)}
              placeholder="Left file / directory path"
            />
          </div>
          <FileCode size={14} className="text-devforge-text-muted flex-shrink-0" />
          <div className="flex-1 flex items-center gap-2">
            <button onClick={() => pickFile('right')} className="btn-ghost text-xs">
              <FileSearch size={12} /> Browse
            </button>
            <input
              className="flex-1 bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
              value={rightPath || ''}
              onChange={(e) => setRightPath(e.target.value || null)}
              placeholder="Right file / directory path"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full"><Spinner size={20} /></div>
        ) : error ? (
          <div className="p-4 text-xs text-level-error">{error}</div>
        ) : activeTab === 'files' && diffContent ? (
          <pre className="text-xs font-mono p-4 leading-relaxed whitespace-pre-wrap">{renderDiff(diffContent)}</pre>
        ) : activeTab === 'dirs' && dirComparison ? (
          <div className="p-3">
            <div className="flex items-center gap-2 mb-3 text-xs text-devforge-text-muted">
              <Layers size={12} />
              <span>Comparing: {dirComparison.leftPath} ↔ {dirComparison.rightPath}</span>
            </div>
            <div className="space-y-0.5">
              {dirComparison.entries.map((entry: any) => (
                <div key={entry.file} className="flex items-center gap-2 px-3 py-1 text-xs hover:bg-devforge-hover rounded">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    entry.status === 'added' ? 'bg-green-500' :
                    entry.status === 'removed' ? 'bg-red-500' :
                    entry.status === 'modified' ? 'bg-yellow-500' :
                    'bg-devforge-border'
                  }`} />
                  <span className={getStatusColor(entry.status)}>
                    {entry.status === 'added' ? '+ ' : entry.status === 'removed' ? '- ' : entry.status === 'modified' ? '~ ' : '= '}
                  </span>
                  <span className="text-devforge-text font-mono">{entry.file}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-xs text-devforge-text-muted">
            Select two files or directories to compare
          </div>
        )}
      </div>
    </div>
  )
}

function renderDiff(diff: string): React.ReactNode {
  if (!diff) return <span className="text-devforge-text-muted italic">Files are identical</span>
  return diff.split('\n').map((line, i) => {
    let className = ''
    if (line.startsWith('+')) className = 'text-green-400 bg-green-900/10'
    else if (line.startsWith('-')) className = 'text-red-400 bg-red-900/10'
    else if (line.startsWith('@')) className = 'text-blue-400'
    else className = 'text-devforge-text-muted'
    return <div key={i} className={className}>{line}</div>
  })
}
