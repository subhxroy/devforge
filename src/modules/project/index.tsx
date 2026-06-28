import { useCallback, useState } from 'react'
import { FolderOpen, FileCode, PackageSearch, AlertTriangle, FileText, Code2 } from 'lucide-react'
import { useProjectStore } from '../../store/project'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'

export default function ProjectModule(): JSX.Element {
  const projectPath = useProjectStore((s) => s.projectPath)
  const stats = useProjectStore((s) => s.stats)
  const dependencies = useProjectStore((s) => s.dependencies)
  const todos = useProjectStore((s) => s.todos)
  const loading = useProjectStore((s) => s.loading)
  const error = useProjectStore((s) => s.error)
  const setProjectPath = useProjectStore((s) => s.setProjectPath)
  const setStats = useProjectStore((s) => s.setStats)
  const setDependencies = useProjectStore((s) => s.setDependencies)
  const setTodos = useProjectStore((s) => s.setTodos)
  const setLoading = useProjectStore((s) => s.setLoading)
  const setError = useProjectStore((s) => s.setError)

  const [activeTab, setActiveTab] = useState<'overview' | 'dependencies' | 'todos'>('overview')

  const loadProject = useCallback(async (path: string) => {
    setLoading(true)
    setError(null)
    try {
      const [statsResult, depsResult, todosResult] = await Promise.all([
        window.devforge.trpc.query('project:get-stats', { projectPath: path }),
        window.devforge.trpc.query('project:get-dependencies', { projectPath: path }),
        window.devforge.trpc.query('project:get-todos', { projectPath: path })
      ])
      if (isError(statsResult)) throw new Error(statsResult.error.message)
      if (isError(depsResult)) throw new Error(depsResult.error.message)
      if (isError(todosResult)) throw new Error(todosResult.error.message)
      setStats(extractData(statsResult))
      setDependencies(extractData(depsResult))
      setTodos(extractData(todosResult))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleOpen = async () => {
    try {
      const result = await window.devforge.trpc.query('dialog:open-directory', null)
      if (result) {
        const path = extractData<string>(result)
        setProjectPath(path)
        await loadProject(path)
      }
    } catch {
      // cancelled
    }
  }

  if (!projectPath) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-devforge-text-muted">
        <div className="text-center space-y-3">
          <Code2 size={32} className="mx-auto opacity-30" />
          <div className="text-sm font-medium">Project Analyzer</div>
          <div className="text-xs">Open a project to analyze its structure, dependencies, and todos</div>
          <button onClick={handleOpen} className="btn-primary mt-2 mx-auto">
            <FolderOpen size={14} /> Open Project
          </button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-devforge-text-muted p-6">
        <div className="text-center max-w-md">
          <div className="text-sm text-level-error mb-2">Error</div>
          <div className="text-xs text-devforge-text-muted mb-4">{error}</div>
          <button onClick={handleOpen} className="btn-primary mx-auto">
            <FolderOpen size={14} /> Open Different Project
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <button onClick={handleOpen} className="btn-ghost text-xs">
          <FolderOpen size={14} /> Open
        </button>
        <div className="flex gap-1 ml-3">
          {(['overview', 'dependencies', 'todos'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                activeTab === tab ? 'bg-devforge-hover text-devforge-text' : 'text-devforge-text-muted hover:text-devforge-text'
              }`}
            >
              {tab === 'overview' && 'Overview'}
              {tab === 'dependencies' && 'Dependencies'}
              {tab === 'todos' && 'TODOs & FIXMEs'}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        {loading && <Spinner size={14} />}
      </div>

      <div className="flex-1 overflow-auto p-6">
        {loading && !stats ? (
          <div className="flex items-center justify-center h-full">
            <Spinner size={20} />
          </div>
        ) : activeTab === 'overview' && stats ? (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Total Files" value={stats.totalFiles.toLocaleString()} icon={<FileText size={16} />} />
              <StatCard label="Total Lines" value={stats.totalLines.toLocaleString()} icon={<Code2 size={16} />} />
              <StatCard label="Total Size" value={formatSize(stats.totalSize)} icon={<FileCode size={16} />} />
            </div>

            <div>
              <div className="text-sm font-medium text-devforge-text mb-3">Languages</div>
              <div className="space-y-2">
                {Object.entries(stats.languages).sort(([, a], [, b]) => b.percentage - a.percentage).map(([lang, info]) => (
                  <div key={lang} className="flex items-center gap-3">
                    <div className="w-24 text-xs text-devforge-text-muted truncate">{lang}</div>
                    <div className="flex-1 h-2 bg-devforge-bg rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${info.percentage}%` }} />
                    </div>
                    <div className="w-16 text-xs text-devforge-text-muted text-right">{info.percentage}%</div>
                    <div className="w-20 text-xs text-devforge-text-muted text-right">{info.files} files</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-devforge-text mb-3">Largest Files</div>
              <div className="space-y-1">
                {stats.largestFiles.slice(0, 10).map((file) => (
                  <div key={file.path} className="flex items-center gap-3 px-3 py-1.5 rounded bg-devforge-bg/50 text-xs">
                    <FileCode size={12} className="text-devforge-text-muted flex-shrink-0" />
                    <span className="text-devforge-text truncate flex-1">{file.path}</span>
                    <span className="text-devforge-text-muted">{file.lines} lines</span>
                    <span className="text-devforge-text-muted">{formatSize(file.size)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === 'dependencies' ? (
          <div>
            {dependencies.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-xs text-devforge-text-muted">No dependencies found</div>
            ) : (
              <div className="space-y-1">
                {dependencies.map((dep) => (
                  <div key={dep.name} className="flex items-center gap-3 px-3 py-2 rounded bg-devforge-bg/50 text-xs">
                    <PackageSearch size={12} className="text-devforge-text-muted flex-shrink-0" />
                    <span className="text-devforge-text flex-1">{dep.name}</span>
                    <span className="text-devforge-text-muted">{dep.version}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                      dep.type === 'prod' ? 'bg-blue-900/30 text-blue-400' :
                      dep.type === 'dev' ? 'bg-green-900/30 text-green-400' :
                      'bg-yellow-900/30 text-yellow-400'
                    }`}>{dep.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'todos' ? (
          <div>
            {todos.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-xs text-devforge-text-muted">No TODOs or FIXMEs found</div>
            ) : (
              <div className="space-y-1">
                {todos.map((todo, i) => (
                  <div key={i} className="flex items-start gap-3 px-3 py-2 rounded bg-devforge-bg/50 text-xs">
                    <AlertTriangle size={12} className={`flex-shrink-0 mt-0.5 ${
                      todo.type === 'FIXME' ? 'text-level-error' :
                      todo.type === 'HACK' ? 'text-yellow-400' :
                      todo.type === 'TODO' ? 'text-blue-400' :
                      'text-devforge-text-muted'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-devforge-text truncate">{todo.text}</div>
                      <div className="text-devforge-text-muted mt-0.5">{todo.file}:{todo.line}</div>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                      todo.type === 'FIXME' ? 'bg-red-900/30 text-red-400' :
                      todo.type === 'HACK' ? 'bg-yellow-900/30 text-yellow-400' :
                      'bg-blue-900/30 text-blue-400'
                    }`}>{todo.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }): JSX.Element {
  return (
    <div className="bg-devforge-bg/50 rounded-lg p-4 border border-devforge-border">
      <div className="flex items-center gap-2 text-devforge-text-muted text-xs mb-1">{icon}{label}</div>
      <div className="text-xl font-semibold text-devforge-text">{value}</div>
    </div>
  )
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
