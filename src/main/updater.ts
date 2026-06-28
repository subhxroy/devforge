import { autoUpdater } from 'electron-updater'
import { BrowserWindow } from 'electron'

let updateCheckInProgress = false

export function setupAutoUpdater(): void {
  autoUpdater.logger = null
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    updateCheckInProgress = true
    sendToWindow('update:checking')
  })

  autoUpdater.on('update-available', (info) => {
    updateCheckInProgress = false
    sendToWindow('update:available', {
      version: info.version,
      releaseDate: info.releaseDate,
      releaseNotes: info.releaseNotes
    })
  })

  autoUpdater.on('update-not-available', () => {
    updateCheckInProgress = false
    sendToWindow('update:not-available')
  })

  autoUpdater.on('error', (err) => {
    updateCheckInProgress = false
    sendToWindow('update:error', { message: err.message })
  })

  autoUpdater.on('download-progress', (progress) => {
    sendToWindow('update:download-progress', {
      percent: progress.percent,
      bytesPerSecond: progress.bytesPerSecond,
      total: progress.total,
      transferred: progress.transferred
    })
  })

  autoUpdater.on('update-downloaded', () => {
    sendToWindow('update:downloaded')
  })

  // Check for updates after a delay
  setTimeout(() => {
    checkForUpdates()
  }, 10000)
}

export function checkForUpdates(): void {
  if (updateCheckInProgress) return
  autoUpdater.checkForUpdates().catch(() => {
    // Silent fail — user may be offline
  })
}

export function downloadUpdate(): void {
  autoUpdater.downloadUpdate().catch(() => {
    sendToWindow('update:error', { message: 'Failed to download update' })
  })
}

export function installUpdate(): void {
  autoUpdater.quitAndInstall(false, true)
}

function sendToWindow(channel: string, data?: unknown): void {
  const win = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
  if (win && !win.isDestroyed()) {
    win.webContents.send(channel, data)
  }
}
