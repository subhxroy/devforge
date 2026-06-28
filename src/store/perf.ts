import { create } from 'zustand'
import type { SystemStats } from '../../shared/types'

interface PerfStore {
  stats: SystemStats | null
  history: SystemStats[]
  monitoring: boolean
  loading: boolean
  error: string | null
  setStats: (stats: SystemStats | null) => void
  addHistory: (stats: SystemStats) => void
  setMonitoring: (monitoring: boolean) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const maxHistory = 120

export const usePerfStore = create<PerfStore>((set) => ({
  stats: null,
  history: [],
  monitoring: false,
  loading: false,
  error: null,
  setStats: (stats) => set({ stats }),
  addHistory: (stats) => set((s) => ({ history: [...s.history, stats].slice(-maxHistory) })),
  setMonitoring: (monitoring) => set({ monitoring }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set({ stats: null, history: [], monitoring: false, loading: false, error: null })
}))
