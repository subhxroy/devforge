import { create } from 'zustand'

interface DiffStore {
  leftPath: string | null
  rightPath: string | null
  diffContent: string
  dirComparison: any | null
  loading: boolean
  error: string | null
  setLeftPath: (path: string | null) => void
  setRightPath: (path: string | null) => void
  setDiffContent: (content: string) => void
  setDirComparison: (data: any | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  leftPath: null,
  rightPath: null,
  diffContent: '',
  dirComparison: null,
  loading: false,
  error: null
}

export const useDiffStore = create<DiffStore>((set) => ({
  ...initialState,
  setLeftPath: (leftPath) => set({ leftPath }),
  setRightPath: (rightPath) => set({ rightPath }),
  setDiffContent: (diffContent) => set({ diffContent }),
  setDirComparison: (dirComparison) => set({ dirComparison }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
