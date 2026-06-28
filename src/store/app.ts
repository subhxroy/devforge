import { create } from 'zustand'
import type { ModuleName } from '../../shared/types'

type FontSize = 'compact' | 'normal' | 'relaxed'
type FontFamily = 'Inter' | 'JetBrains Mono'

interface Notification {
  id: string
  type: 'error' | 'warning' | 'success' | 'info'
  message: string
  timestamp: number
}

interface RecentItem {
  type: 'repo' | 'project' | 'db' | 'env' | 'log'
  path: string
  label: string
  timestamp: number
}

interface AppStore {
  activeModule: ModuleName
  theme: 'system' | 'dark' | 'light'
  sidebarCollapsed: boolean
  commandPaletteOpen: boolean
  fontSize: FontSize
  fontFamily: FontFamily
  notifications: Notification[]
  recents: RecentItem[]
  setActiveModule: (module: ModuleName) => void
  setTheme: (theme: 'system' | 'dark' | 'light') => void
  toggleSidebar: () => void
  setCommandPaletteOpen: (open: boolean) => void
  setFontSize: (size: FontSize) => void
  setFontFamily: (family: FontFamily) => void
  addNotification: (type: Notification['type'], message: string) => void
  removeNotification: (id: string) => void
  addRecent: (item: RecentItem) => void
  clearRecents: () => void
  removeRecent: (path: string) => void
}

export const useAppStore = create<AppStore>((set) => ({
  activeModule: 'git',
  theme: 'dark',
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  fontSize: 'normal',
  fontFamily: 'Inter',
  notifications: [],
  recents: [],
  setActiveModule: (module) => set({ activeModule: module }),
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setFontSize: (fontSize) => set({ fontSize }),
  setFontFamily: (fontFamily) => set({ fontFamily }),
  addNotification: (type, message) => set((s) => ({
    notifications: [...s.notifications, { id: `n_${Date.now()}`, type, message, timestamp: Date.now() }].slice(-5)
  })),
  removeNotification: (id) => set((s) => ({
    notifications: s.notifications.filter((n) => n.id !== id)
  })),
  addRecent: (item) => set((s) => ({
    recents: [item, ...s.recents.filter((r) => r.path !== item.path)].slice(0, 20)
  })),
  clearRecents: () => set({ recents: [] }),
  removeRecent: (path) => set((s) => ({
    recents: s.recents.filter((r) => r.path !== path)
  }))
}))
