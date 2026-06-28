import { create } from 'zustand'
import type { Snippet } from '../../shared/types'

interface SnippetsStore {
  snippets: Snippet[]
  activeTag: string
  searchQuery: string
  loading: boolean
  error: string | null
  setSnippets: (snippets: Snippet[]) => void
  setActiveTag: (tag: string) => void
  setSearchQuery: (query: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  snippets: [],
  activeTag: 'All',
  searchQuery: '',
  loading: false,
  error: null
}

export const useSnippetsStore = create<SnippetsStore>((set) => ({
  ...initialState,
  setSnippets: (snippets) => set({ snippets }),
  setActiveTag: (activeTag) => set({ activeTag }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
