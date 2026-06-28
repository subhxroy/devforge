import { create } from 'zustand'
import type { EnvEntry } from '../../shared/types'

interface EnvStore {
  envFilePath: string | null
  entries: EnvEntry[]
  modified: boolean
  loading: boolean
  error: string | null
  setEnvFilePath: (path: string | null) => void
  setEntries: (entries: EnvEntry[]) => void
  setModified: (modified: boolean) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  addEntry: (entry: EnvEntry) => void
  updateEntry: (index: number, entry: EnvEntry) => void
  removeEntry: (index: number) => void
  toggleEntry: (index: number) => void
  reset: () => void
}

const initialState = {
  envFilePath: null,
  entries: [],
  modified: false,
  loading: false,
  error: null
}

export const useEnvStore = create<EnvStore>((set) => ({
  ...initialState,
  setEnvFilePath: (envFilePath) => set({ envFilePath }),
  setEntries: (entries) => set({ entries, modified: false }),
  setModified: (modified) => set({ modified }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  addEntry: (entry) => set((s) => ({ entries: [...s.entries, entry], modified: true })),
  updateEntry: (index, entry) => set((s) => {
    const entries = [...s.entries]
    entries[index] = entry
    return { entries, modified: true }
  }),
  removeEntry: (index) => set((s) => ({
    entries: s.entries.filter((_, i) => i !== index),
    modified: true
  })),
  toggleEntry: (index) => set((s) => {
    const entries = [...s.entries]
    entries[index] = { ...entries[index], enabled: !entries[index].enabled }
    return { entries, modified: true }
  }),
  reset: () => set(initialState)
}))
