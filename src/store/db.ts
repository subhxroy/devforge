import { create } from 'zustand'
import type { DbTable, DbColumn, DbQueryResult } from '../../shared/types'

interface DbConnection {
  id: string
  nickname: string
  type: string
}

interface DbStore {
  connections: DbConnection[]
  activeConnection: string | null
  tables: DbTable[]
  columns: DbColumn[]
  queryResult: DbQueryResult | null
  queryHistory: string[]
  loading: boolean
  error: string | null
  setConnections: (connections: DbConnection[]) => void
  setActiveConnection: (id: string | null) => void
  setTables: (tables: DbTable[]) => void
  setColumns: (columns: DbColumn[]) => void
  setQueryResult: (result: DbQueryResult | null) => void
  addQueryHistory: (sql: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  connections: [],
  activeConnection: null,
  tables: [],
  columns: [],
  queryResult: null,
  queryHistory: [],
  loading: false,
  error: null
}

export const useDbStore = create<DbStore>((set) => ({
  ...initialState,
  setConnections: (connections) => set({ connections }),
  setActiveConnection: (activeConnection) => set({ activeConnection }),
  setTables: (tables) => set({ tables }),
  setColumns: (columns) => set({ columns }),
  setQueryResult: (queryResult) => set({ queryResult }),
  addQueryHistory: (sql) => set((s) => ({ queryHistory: [sql, ...s.queryHistory].slice(0, 50) })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
