import { useEffect, useCallback, type DragEvent } from 'react'
import { useAppStore } from './store/app'
import TitleBar from './components/layout/TitleBar'
import Sidebar from './components/layout/Sidebar'
import CommandPalette from './components/layout/CommandPalette'
import Toast from './components/layout/Toast'
import ErrorBoundary from './components/layout/ErrorBoundary'
import GitModule from './modules/git/index'
import ProjectModule from './modules/project/index'
import DatabaseModule from './modules/database/index'
import ApiClientModule from './modules/api-client/index'
import FileDiffModule from './modules/file-diff/index'
import LogAnalyzerModule from './modules/log-analyzer/index'
import DockerModule from './modules/docker/index'
import SshModule from './modules/ssh/index'
import SnippetsModule from './modules/snippets/index'
import FormatterModule from './modules/formatter/index'
import ProfilerModule from './modules/profiler/index'
import EnvManagerModule from './modules/env-manager/index'
import SettingsModule from './modules/settings/index'
import { useGlobalShortcuts } from './lib/useGlobalShortcuts'
import type { ModuleName } from '../shared/types'

const MODULE_MAP: Record<string, React.ComponentType> = {
  'git': GitModule,
  'project': ProjectModule,
  'database': DatabaseModule,
  'api-client': ApiClientModule,
  'file-diff': FileDiffModule,
  'log-analyzer': LogAnalyzerModule,
  'docker': DockerModule,
  'ssh': SshModule,
  'snippets': SnippetsModule,
  'formatter': FormatterModule,
  'profiler': ProfilerModule,
  'env-manager': EnvManagerModule,
  'settings': SettingsModule
}

function ModuleRenderer(): JSX.Element | null {
  const activeModule = useAppStore((s) => s.activeModule)
  const Component = MODULE_MAP[activeModule]
  if (!Component) return null
  return (
    <ErrorBoundary key={activeModule}>
      <Component />
    </ErrorBoundary>
  )
}

export default function App(): JSX.Element {
  const setActiveModule = useAppStore((s) => s.setActiveModule)
  const fontSize = useAppStore((s) => s.fontSize)
  const fontFamily = useAppStore((s) => s.fontFamily)
  const addNotification = useAppStore((s) => s.addNotification)
  const addRecent = useAppStore((s) => s.addRecent)

  useGlobalShortcuts()

  // Load recents from disk on mount
  useEffect(() => {
    window.devforge.recents.load().then((recents: unknown) => {
      if (Array.isArray(recents)) {
        const store = useAppStore.getState()
        recents.forEach((r: any) => store.addRecent(r))
      }
    }).catch(() => {})
  }, [])

  // Persist recents to disk whenever they change
  useEffect(() => {
    const unsub = useAppStore.subscribe((state, prev) => {
      if (state.recents !== prev.recents) {
        window.devforge.recents.save(state.recents).catch(() => {})
      }
    })
    return unsub
  }, [])

  // Drag-and-drop handler
  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const files = Array.from(e.dataTransfer.files)
    if (files.length === 0) return
    const path = files[0].path

    // Determine type from path
    const isDir = files[0].type === '' // Electron doesn't expose isDir in drag
    const name = files[0].name

    if (name.endsWith('.env')) {
      setActiveModule('env-manager' as ModuleName)
      addRecent({ type: 'env', path, label: name, timestamp: Date.now() })
      addNotification('info', `Dropped .env file: ${name}`)
    } else if (name.endsWith('.log') || name.endsWith('.txt')) {
      setActiveModule('log-analyzer' as ModuleName)
      addRecent({ type: 'log', path, label: name, timestamp: Date.now() })
      addNotification('info', `Dropped log file: ${name}`)
    } else if (isDir || !files[0].type) {
      setActiveModule('git' as ModuleName)
      addRecent({ type: 'repo', path, label: name, timestamp: Date.now() })
      addNotification('info', `Dropped folder: ${name}`)
    }
  }, [setActiveModule, addRecent, addNotification])

  const fontSizeMap = { compact: 'text-xs', normal: 'text-sm', relaxed: 'text-base' }

  return (
    <div
      className={`h-screen w-screen flex flex-col bg-devforge-bg overflow-hidden ${fontSizeMap[fontSize]}`}
      style={{ fontFamily }}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <TitleBar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <ModuleRenderer />
        </main>
      </div>
      <CommandPalette />
      <Toast />
    </div>
  )
}
