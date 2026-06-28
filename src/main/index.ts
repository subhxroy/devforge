import { app, BrowserWindow, shell, globalShortcut, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { createIPCHandler } from './ipc'
import { setupAutoUpdater, checkForUpdates, downloadUpdate, installUpdate } from './updater'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    show: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0A0A0A',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function registerGlobalShortcuts(): void {
  if (is.dev) {
    globalShortcut.register('F12', () => {
      mainWindow?.webContents.toggleDevTools()
    })
  }

  globalShortcut.register('CommandOrControl+R', () => {
    if (is.dev) mainWindow?.reload()
  })
}

function registerUpdateIPC(): void {
  ipcMain.handle('update:check', () => {
    checkForUpdates()
    return true
  })

  ipcMain.handle('update:download', () => {
    downloadUpdate()
    return true
  })

  ipcMain.handle('update:install', () => {
    installUpdate()
    return true
  })
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.devforge')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createIPCHandler()
  createWindow()
  registerGlobalShortcuts()
  registerUpdateIPC()
  setupAutoUpdater()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

export { mainWindow }
