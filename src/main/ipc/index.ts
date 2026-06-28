import { ipcMain, dialog, app } from 'electron'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'
import { appRouter } from './router'

const CONFIG_DIR = join(app.getPath('userData'), 'devforge-config')
const RECENTS_FILE = join(CONFIG_DIR, 'recents.json')

function ensureConfigDir(): void {
  if (!existsSync(CONFIG_DIR)) mkdirSync(CONFIG_DIR, { recursive: true })
}

export function createIPCHandler(): void {
  ipcMain.handle('trpc:query', async (_event, path: string, input: unknown) => {
    try {
      const procedure = getProcedure(path, 'query')
      if (!procedure) throw new Error(`Unknown query procedure: ${path}`)
      return { result: { data: await procedure(input) } }
    } catch (error) {
      return { error: { message: (error as Error).message } }
    }
  })

  ipcMain.handle('trpc:mutate', async (_event, path: string, input: unknown) => {
    try {
      const procedure = getProcedure(path, 'mutate')
      if (!procedure) throw new Error(`Unknown mutate procedure: ${path}`)
      return { result: { data: await procedure(input) } }
    } catch (error) {
      return { error: { message: (error as Error).message } }
    }
  })

  ipcMain.handle('dialog:open-directory', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] })
    if (result.canceled) return null
    return result.filePaths[0]
  })

  ipcMain.handle('dialog:open-file', async (_event, filters?: Electron.FileFilter[]) => {
    const result = await dialog.showOpenDialog({ properties: ['openFile'], filters })
    if (result.canceled) return null
    return result.filePaths[0]
  })

  ipcMain.handle('window:minimize', () => {
    const { BrowserWindow } = require('electron')
    BrowserWindow.getFocusedWindow()?.minimize()
  })

  ipcMain.handle('window:maximize', () => {
    const { BrowserWindow } = require('electron')
    const win = BrowserWindow.getFocusedWindow()
    if (win?.isMaximized()) win.unmaximize()
    else win?.maximize()
  })

  ipcMain.handle('window:close', () => {
    const { BrowserWindow } = require('electron')
    BrowserWindow.getFocusedWindow()?.close()
  })

  ipcMain.handle('window:is-maximized', () => {
    const { BrowserWindow } = require('electron')
    return BrowserWindow.getFocusedWindow()?.isMaximized() ?? false
  })

  // ─── Recents ───
  ipcMain.handle('recents:load', () => {
    ensureConfigDir()
    if (!existsSync(RECENTS_FILE)) return []
    try {
      return JSON.parse(readFileSync(RECENTS_FILE, 'utf-8'))
    } catch { return [] }
  })

  ipcMain.handle('recents:save', (_event, recents: unknown) => {
    ensureConfigDir()
    writeFileSync(RECENTS_FILE, JSON.stringify(recents, null, 2))
    return true
  })

  // ─── Drag-and-drop file opened ───
  ipcMain.handle('file:opened', (_event, filePath: string) => {
    return filePath
  })
}

function getProcedure(
  path: string,
  _type: 'query' | 'mutate'
): ((input: unknown) => Promise<unknown>) | null {
  const router = appRouter as unknown as Record<string, unknown>
  const procedure = router[path]
  if (typeof procedure === 'object' && procedure !== null) {
    const p = procedure as Record<string, unknown>
    if (typeof p.query === 'function') return p.query as (input: unknown) => Promise<unknown>
    if (typeof p.mutate === 'function') return p.mutate as (input: unknown) => Promise<unknown>
  }
  return null
}
