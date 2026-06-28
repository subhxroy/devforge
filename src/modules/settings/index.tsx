import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/app'

type UpdateStatus = 'idle' | 'checking' | 'available' | 'not-available' | 'downloading' | 'downloaded' | 'error'

interface UpdateInfo {
  version?: string
  releaseDate?: string
  percent?: number
}

const MODULE_SHORTCUTS: Array<{ label: string; keys: string }> = [
  { label: 'Command Palette', keys: '⌘K' },
  { label: 'Settings', keys: '⌘,' },
  { label: 'Switch Modules', keys: '⌘1-9' },
  { label: 'Refresh Module', keys: '⌘R' },
  { label: 'DevTools', keys: 'F12' },
]

const STORAGE_ESTIMATES = {
  'devforge-config': '~4 KB',
  'Cache': '~0 KB'
}

export default function SettingsModule(): JSX.Element {
  const theme = useAppStore((s) => s.theme)
  const fontSize = useAppStore((s) => s.fontSize)
  const fontFamily = useAppStore((s) => s.fontFamily)
  const recents = useAppStore((s) => s.recents)
  const setTheme = useAppStore((s) => s.setTheme)
  const setFontSize = useAppStore((s) => s.setFontSize)
  const setFontFamily = useAppStore((s) => s.setFontFamily)
  const clearRecents = useAppStore((s) => s.clearRecents)
  const addNotification = useAppStore((s) => s.addNotification)

  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>('idle')
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo>({})

  useEffect(() => {
    const api = window.devforge.update
    api.onChecking(() => setUpdateStatus('checking'))
    api.onAvailable((info: any) => {
      setUpdateStatus('available')
      setUpdateInfo({ version: info.version, releaseDate: info.releaseDate })
    })
    api.onNotAvailable(() => setUpdateStatus('not-available'))
    api.onError((err: any) => {
      setUpdateStatus('error')
      setUpdateInfo({ version: err.message })
    })
    api.onProgress((p: any) => {
      setUpdateStatus('downloading')
      setUpdateInfo({ percent: p.percent })
    })
    api.onDownloaded(() => setUpdateStatus('downloaded'))

    return () => {
      api.removeAllListeners('update:checking')
      api.removeAllListeners('update:available')
      api.removeAllListeners('update:not-available')
      api.removeAllListeners('update:error')
      api.removeAllListeners('update:download-progress')
      api.removeAllListeners('update:downloaded')
    }
  }, [])

  const handleCheckUpdate = () => {
    window.devforge.update.check()
    setUpdateStatus('checking')
  }

  const handleDownloadUpdate = () => {
    window.devforge.update.download()
    setUpdateStatus('downloading')
  }

  const handleInstallUpdate = () => {
    window.devforge.update.install()
  }

  const handleClearRecents = () => {
    clearRecents()
    window.devforge.recents.save([])
    addNotification('success', 'Recents cleared')
  }

  return (
    <div className="h-full flex flex-col overflow-auto">
      <div className="flex items-center h-11 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <span className="text-xs font-medium text-devforge-text">Settings</span>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl space-y-8">

          <section>
            <div className="text-sm font-medium text-devforge-text mb-3">Appearance</div>
            <div className="bg-devforge-bg/50 rounded-lg border border-devforge-border divide-y divide-devforge-border">
              <div className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm text-devforge-text">Theme</div>
                  <div className="text-xs text-devforge-text-muted">System / Dark / Light</div>
                </div>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as typeof theme)}
                  className="bg-devforge-bg text-sm text-devforge-text border border-devforge-border rounded-md px-3 py-1.5"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="system">System</option>
                </select>
              </div>

              <div className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm text-devforge-text">Font Family</div>
                  <div className="text-xs text-devforge-text-muted">Interface font</div>
                </div>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value as typeof fontFamily)}
                  className="bg-devforge-bg text-sm text-devforge-text border border-devforge-border rounded-md px-3 py-1.5"
                >
                  <option value="Inter">Inter</option>
                  <option value="JetBrains Mono">JetBrains Mono</option>
                </select>
              </div>

              <div className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm text-devforge-text">Font Size</div>
                  <div className="text-xs text-devforge-text-muted">Compact / Normal / Relaxed</div>
                </div>
                <div className="flex gap-1">
                  {(['compact', 'normal', 'relaxed'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setFontSize(size)}
                      className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                        fontSize === size
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'text-devforge-text-muted border border-transparent hover:border-devforge-border'
                      }`}
                    >
                      {size.charAt(0).toUpperCase() + size.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-devforge-text mb-3">Keyboard Shortcuts</div>
            <div className="bg-devforge-bg/50 rounded-lg border border-devforge-border divide-y divide-devforge-border">
              {MODULE_SHORTCUTS.map((shortcut) => (
                <div key={shortcut.label} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-sm text-devforge-text">{shortcut.label}</span>
                  <kbd className="text-[10px] font-mono text-devforge-text-muted bg-devforge-bg px-2 py-0.5 rounded border border-devforge-border">
                    {shortcut.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-devforge-text mb-3">Recents</div>
            <div className="bg-devforge-bg/50 rounded-lg border border-devforge-border p-4">
              {recents.length === 0 ? (
                <div className="text-xs text-devforge-text-muted">No recent items</div>
              ) : (
                <div className="space-y-1 mb-3">
                  {recents.slice(0, 5).map((r) => (
                    <div key={r.path} className="flex items-center gap-2 text-xs text-devforge-text-muted">
                      <span className="text-[10px] uppercase px-1 py-0.5 rounded bg-devforge-bg">
                        {r.type}
                      </span>
                      <span className="truncate">{r.label}</span>
                    </div>
                  ))}
                </div>
              )}
              {recents.length > 0 && (
                <button onClick={handleClearRecents} className="btn-ghost text-xs">
                  Clear Recents
                </button>
              )}
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-devforge-text mb-3">Updates</div>
            <div className="bg-devforge-bg/50 rounded-lg border border-devforge-border p-4">
              {updateStatus === 'idle' && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-devforge-text-muted">Check for updates</span>
                  <button onClick={handleCheckUpdate} className="btn-primary text-xs">Check</button>
                </div>
              )}
              {updateStatus === 'checking' && (
                <div className="flex items-center gap-2 text-xs text-devforge-text-muted">
                  <span className="animate-pulse">●</span> Checking for updates...
                </div>
              )}
              {updateStatus === 'available' && (
                <div className="space-y-2">
                  <div className="text-xs text-green-400">Update available: v{updateInfo.version}</div>
                  <button onClick={handleDownloadUpdate} className="btn-primary text-xs">Download</button>
                </div>
              )}
              {updateStatus === 'not-available' && (
                <div className="text-xs text-devforge-text-muted">You're on the latest version.</div>
              )}
              {updateStatus === 'downloading' && (
                <div className="space-y-2">
                  <div className="text-xs text-devforge-text-muted">Downloading... {updateInfo.percent?.toFixed(0)}%</div>
                  <div className="h-1.5 bg-devforge-bg rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${updateInfo.percent || 0}%` }} />
                  </div>
                </div>
              )}
              {updateStatus === 'downloaded' && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-green-400">Update downloaded</span>
                  <button onClick={handleInstallUpdate} className="btn-primary text-xs">Install & Restart</button>
                </div>
              )}
              {updateStatus === 'error' && (
                <div className="text-xs text-level-error">
                  Update check failed: {updateInfo.version}
                  <button onClick={handleCheckUpdate} className="btn-ghost text-xs ml-2">Retry</button>
                </div>
              )}
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-devforge-text mb-3">About</div>
            <div className="bg-devforge-bg/50 rounded-lg border border-devforge-border divide-y divide-devforge-border">
              <div className="flex justify-between px-4 py-2.5 text-sm">
                <span className="text-devforge-text-muted">Version</span>
                <span className="font-mono text-devforge-text">1.0.0</span>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-sm">
                <span className="text-devforge-text-muted">Electron</span>
                <span className="font-mono text-devforge-text">
                  {typeof window !== 'undefined' ? window.devforge?.versions?.electron : '?'}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-sm">
                <span className="text-devforge-text-muted">Node</span>
                <span className="font-mono text-devforge-text">
                  {typeof window !== 'undefined' ? window.devforge?.versions?.node : '?'}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-sm">
                <span className="text-devforge-text-muted">Chrome</span>
                <span className="font-mono text-devforge-text">
                  {typeof window !== 'undefined' ? window.devforge?.versions?.chrome : '?'}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-sm">
                <span className="text-devforge-text-muted">Platform</span>
                <span className="font-mono text-devforge-text">
                  {typeof window !== 'undefined' ? window.devforge?.platform : '?'}
                </span>
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-medium text-devforge-text mb-3">Storage</div>
            <div className="bg-devforge-bg/50 rounded-lg border border-devforge-border divide-y divide-devforge-border">
              {Object.entries(STORAGE_ESTIMATES).map(([key, val]) => (
                <div key={key} className="flex justify-between px-4 py-2.5 text-sm">
                  <span className="text-devforge-text-muted">{key}</span>
                  <span className="font-mono text-devforge-text">{val}</span>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  )
}
