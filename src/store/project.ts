import { create } from 'zustand'
import type { ProjectStats, Dependency, TodoComment } from '../../shared/types'

interface ProjectStore {
  projectPath: string | null
  stats: ProjectStats | null
  dependencies: Dependency[]
  todos: TodoComment[]
  loading: boolean
  error: string | null
  setProjectPath: (path: string | null) => void
  setStats: (stats: ProjectStats | null) => void
  setDependencies: (deps: Dependency[]) => void
  setTodos: (todos: TodoComment[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  projectPath: null,
  stats: null,
  dependencies: [],
  todos: [],
  loading: false,
  error: null
}

export const useProjectStore = create<ProjectStore>((set) => ({
  ...initialState,
  setProjectPath: (projectPath) => set({ projectPath }),
  setStats: (stats) => set({ stats }),
  setDependencies: (dependencies) => set({ dependencies }),
  setTodos: (todos) => set({ todos }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
