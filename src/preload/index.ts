import { contextBridge, ipcRenderer } from 'electron'

export type TRPCLink = {
  query: (path: string, input: unknown) => Promise<unknown>
  mutate: (path: string, input: unknown) => Promise<unknown>
}

const trpcLink: TRPCLink = {
  query: (path, input) => ipcRenderer.invoke('trpc:query', path, input),
  mutate: (path, input) => ipcRenderer.invoke('trpc:mutate', path, input)
}

contextBridge.exposeInMainWorld('devforge', {
  trpc: trpcLink,
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    node: process.versions.node,
    chrome: process.versions.chrome
  },
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:is-maximized')
  },
  recents: {
    load: () => ipcRenderer.invoke('recents:load'),
    save: (recents: unknown) => ipcRenderer.invoke('recents:save', recents)
  },
  update: {
    check: () => ipcRenderer.invoke('update:check'),
    download: () => ipcRenderer.invoke('update:download'),
    install: () => ipcRenderer.invoke('update:install'),
    onChecking: (cb: () => void) => ipcRenderer.on('update:checking', cb),
    onAvailable: (cb: (info: unknown) => void) => ipcRenderer.on('update:available', (_e, info) => cb(info)),
    onNotAvailable: (cb: () => void) => ipcRenderer.on('update:not-available', cb),
    onError: (cb: (err: unknown) => void) => ipcRenderer.on('update:error', (_e, err) => cb(err)),
    onProgress: (cb: (progress: unknown) => void) => ipcRenderer.on('update:download-progress', (_e, p) => cb(p)),
    onDownloaded: (cb: () => void) => ipcRenderer.on('update:downloaded', cb),
    removeAllListeners: (channel: string) => ipcRenderer.removeAllListeners(channel)
  }
})
