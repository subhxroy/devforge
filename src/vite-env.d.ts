/// <reference types="vite/client" />

interface Window {
  devforge: {
    trpc: {
      query: (path: string, input: unknown) => Promise<unknown>
      mutate: (path: string, input: unknown) => Promise<unknown>
    }
    platform: NodeJS.Platform
    versions: Record<string, string>
    window: {
      minimize: () => Promise<void>
      maximize: () => Promise<void>
      close: () => Promise<void>
      isMaximized: () => Promise<boolean>
    }
    recents: {
      load: () => Promise<unknown[]>
      save: (recents: unknown) => Promise<boolean>
    }
    update: {
      check: () => Promise<boolean>
      download: () => Promise<boolean>
      install: () => Promise<boolean>
      onChecking: (cb: () => void) => void
      onAvailable: (cb: (info: unknown) => void) => void
      onNotAvailable: (cb: () => void) => void
      onError: (cb: (err: unknown) => void) => void
      onProgress: (cb: (progress: unknown) => void) => void
      onDownloaded: (cb: () => void) => void
      removeAllListeners: (channel: string) => void
    }
  }
}
