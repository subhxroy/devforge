import { create } from 'zustand'
import type { LogEntry, LogOpenResult } from '../../shared/types'

interface LogStore {
  logResult: LogOpenResult | null
  filePath: string | null
  searchResults: LogEntry[]
  loading: boolean
  error: string | null
  setLogResult: (result: LogOpenResult | null) => void
  setFilePath: (path: string | null) => void
  setSearchResults: (results: LogEntry[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  logResult: null,
  filePath: null,
  searchResults: [],
  loading: false,
  error: null
}

export const useLogStore = create<LogStore>((set) => ({
  ...initialState,
  setLogResult: (logResult) => set({ logResult }),
  setFilePath: (filePath) => set({ filePath }),
  setSearchResults: (searchResults) => set({ searchResults }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
