import { useCallback } from 'react'
import { FolderOpen, RefreshCw, GitBranch } from 'lucide-react'
import { useGitStore } from '../../store/git'
import CommitGraph from './CommitGraph'
import CommitDetail from './CommitDetail'
import StatusBar from './StatusBar'
import Dropdown from '../../components/ui/Dropdown'
import Spinner from '../../components/ui/Spinner'

export default function GitModule(): JSX.Element {
  const repoPath = useGitStore((s) => s.repoPath)
  const commits = useGitStore((s) => s.commits)
  const branches = useGitStore((s) => s.branches)
  const currentBranch = useGitStore((s) => s.currentBranch)
  const loading = useGitStore((s) => s.loading)
  const error = useGitStore((s) => s.error)
  const setRepoPath = useGitStore((s) => s.setRepoPath)
  const setCommits = useGitStore((s) => s.setCommits)
  const setBranches = useGitStore((s) => s.setBranches)
  const setCurrentBranch = useGitStore((s) => s.setCurrentBranch)
  const setStatus = useGitStore((s) => s.setStatus)
  const setLoading = useGitStore((s) => s.setLoading)
  const setError = useGitStore((s) => s.setError)

  const loadRepo = useCallback(async (path: string) => {
    setLoading(true)
    setError(null)
    try {
      await fetchAndSetRepoData(path)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleOpenRepo = async () => {
    try {
      const result = await window.devforge.trpc.query('dialog:open-directory', null)
      if (result as string) {
        setRepoPath(result as string)
        await loadRepo(result as string)
      }
    } catch {
      // Dialog cancelled
    }
  }

  const handleRefresh = async () => {
    if (repoPath) {
      await loadRepo(repoPath)
    }
  }

  // Load repo data via IPC
  async function fetchAndSetRepoData(path: string) {
    const repoResult = await window.devforge.trpc.query('git:open-repo', { repoPath: path })
    if (isError(repoResult)) throw new Error(repoResult.error.message)

    const [commitsResult, branchesResult, statusResult] = await Promise.all([
      window.devforge.trpc.query('git:get-log', { repoPath: path, limit: 100 }),
      window.devforge.trpc.query('git:get-branches', { repoPath: path }),
      window.devforge.trpc.query('git:get-status', { repoPath: path })
    ])

    if (isError(commitsResult)) throw new Error(commitsResult.error.message)
    if (isError(branchesResult)) throw new Error(branchesResult.error.message)
    if (isError(statusResult)) throw new Error(statusResult.error.message)

    const branchData = extractData<Array<{ name: string; isCurrent: boolean; isRemote?: boolean; commitHash?: string }>>(branchesResult)
    const current = branchData.find((b) => b.isCurrent)

    setCommits(extractData(commitsResult))
    setBranches(branchData.map((b) => ({
      name: b.name,
      isCurrent: b.isCurrent,
      isRemote: b.isRemote ?? false,
      commitHash: b.commitHash ?? ''
    })))
    setCurrentBranch(current?.name || '')
    setStatus(extractData(statusResult))
  }

  if (!repoPath) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-devforge-text-muted">
        <div className="text-center space-y-3">
          <GitBranch size={32} className="mx-auto opacity-30" />
          <div className="text-sm font-medium">Git Visualizer</div>
          <div className="text-xs">Open a Git repository to visualize its history</div>
          <button
            onClick={handleOpenRepo}
            className="btn-primary mt-2 mx-auto"
          >
            <FolderOpen size={14} />
            Open Repository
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
          <button onClick={handleOpenRepo} className="btn-primary mx-auto">
            <FolderOpen size={14} />
            Open Different Repository
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <button onClick={handleOpenRepo} className="btn-ghost text-xs">
          <FolderOpen size={14} />
          Open Repo
        </button>

        {branches.length > 0 && (
          <Dropdown
            options={branches.map((b) => ({ label: b.name, value: b.name }))}
            value={currentBranch}
            onChange={(val) => setCurrentBranch(val)}
            className="w-40"
          />
        )}

        <div className="flex-1" />

        <button onClick={handleRefresh} className="btn-ghost text-xs" disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>

        {loading && <Spinner size={14} />}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Commit Graph + List */}
        <div className="flex-1 flex flex-col min-w-0 border-r border-devforge-border">
          {commits.length === 0 && !loading ? (
            <div className="flex-1 flex items-center justify-center text-devforge-text-muted">
              <div className="text-xs">No commits in this repository</div>
            </div>
          ) : (
            <CommitGraph />
          )}
        </div>

        {/* Detail Panel */}
        <div className="w-[40%] min-w-[300px] max-w-[500px] flex flex-col bg-devforge-surface">
          <CommitDetail />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  )
}

function isError(result: unknown): result is { error: { message: string } } {
  return (
    typeof result === 'object' &&
    result !== null &&
    'error' in result
  )
}

function extractData<T>(result: unknown): T {
  if (typeof result === 'object' && result !== null && 'result' in result) {
    const r = result as { result: { data: T } }
    return r.result.data
  }
  throw new Error('Unexpected response format')
}
