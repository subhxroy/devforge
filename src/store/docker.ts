import { create } from 'zustand'
import type { DockerContainer } from '../../shared/types'

interface DockerStore {
  containers: DockerContainer[]
  images: any[]
  volumes: any[]
  loading: boolean
  error: string | null
  setContainers: (containers: DockerContainer[]) => void
  setImages: (images: any[]) => void
  setVolumes: (volumes: any[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  containers: [],
  images: [],
  volumes: [],
  loading: false,
  error: null
}

export const useDockerStore = create<DockerStore>((set) => ({
  ...initialState,
  setContainers: (containers) => set({ containers }),
  setImages: (images) => set({ images }),
  setVolumes: (volumes) => set({ volumes }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
