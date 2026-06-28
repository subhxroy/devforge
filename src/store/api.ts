import { create } from 'zustand'
import type { ApiRequestInput, ApiResponse } from '../../shared/types'

interface ApiStore {
  requests: Array<{ id: string; name: string; request: ApiRequestInput }>
  activeRequest: string | null
  response: ApiResponse | null
  sending: boolean
  error: string | null
  setRequests: (requests: Array<{ id: string; name: string; request: ApiRequestInput }>) => void
  setActiveRequest: (id: string | null) => void
  setResponse: (response: ApiResponse | null) => void
  setSending: (sending: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  requests: [],
  activeRequest: null,
  response: null,
  sending: false,
  error: null
}

export const useApiStore = create<ApiStore>((set) => ({
  ...initialState,
  setRequests: (requests) => set({ requests }),
  setActiveRequest: (activeRequest) => set({ activeRequest }),
  setResponse: (response) => set({ response }),
  setSending: (sending) => set({ sending }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
