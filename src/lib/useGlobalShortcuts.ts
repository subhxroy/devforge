import { useEffect } from 'react'
import { useAppStore } from '../store/app'
import type { ModuleName } from '../../shared/types'

const MODULE_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const
const MODULE_ORDER: ModuleName[] = [
  'git', 'project', 'profiler', 'database', 'formatter', 'log-analyzer',
  'api-client', 'ssh', 'docker', 'env-manager', 'snippets', 'file-diff'
]

export function useGlobalShortcuts(): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      const mod = e.metaKey || e.ctrlKey

      if (mod && e.key === 'k') {
        e.preventDefault()
        const isOpen = useAppStore.getState().commandPaletteOpen
        useAppStore.getState().setCommandPaletteOpen(!isOpen)
      }

      if (mod && e.key === ',') {
        e.preventDefault()
        useAppStore.getState().setActiveModule('settings' as ModuleName)
      }

      if (mod && MODULE_KEYS.includes(e.key as typeof MODULE_KEYS[number])) {
        const idx = MODULE_KEYS.indexOf(e.key as typeof MODULE_KEYS[number])
        if (idx < MODULE_ORDER.length) {
          e.preventDefault()
          useAppStore.getState().setActiveModule(MODULE_ORDER[idx])
        }
      }

      if (mod && e.key === 'b') {
        e.preventDefault()
        useAppStore.getState().toggleSidebar()
      }

      if (mod && e.shiftKey && e.key === 't') {
        e.preventDefault()
        const themes: Array<'system' | 'dark' | 'light'> = ['dark', 'light', 'system']
        const current = useAppStore.getState().theme
        const idx = themes.indexOf(current)
        useAppStore.getState().setTheme(themes[(idx + 1) % themes.length])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
