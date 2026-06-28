import { create } from 'zustand'
import type { GitCommit, GitBranch, GitStatus, GitStash } from '../../shared/types'

interface GitStore {
  repoPath: string | null
  commits: GitCommit[]
  branches: GitBranch[]
  currentBranch: string
  status: GitStatus | null
  stashes: GitStash[]
  selectedCommit: GitCommit | null
  loading: boolean
  error: string | null
  setRepoPath: (path: string | null) => void
  setCommits: (commits: GitCommit[]) => void
  setBranches: (branches: GitBranch[]) => void
  setCurrentBranch: (branch: string) => void
  setStatus: (status: GitStatus | null) => void
  setStashes: (stashes: GitStash[]) => void
  setSelectedCommit: (commit: GitCommit | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  repoPath: null,
  commits: [],
  branches: [],
  currentBranch: '',
  status: null,
  stashes: [],
  selectedCommit: null,
  loading: false,
  error: null
}

export const useGitStore = create<GitStore>((set) => ({
  ...initialState,
  setRepoPath: (repoPath) => set({ repoPath }),
  setCommits: (commits) => set({ commits }),
  setBranches: (branches) => set({ branches }),
  setCurrentBranch: (currentBranch) => set({ currentBranch }),
  setStatus: (status) => set({ status }),
  setStashes: (stashes) => set({ stashes }),
  setSelectedCommit: (selectedCommit) => set({ selectedCommit }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
