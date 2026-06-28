import { create } from 'zustand'
interface SshStore {
  connections: Array<{ sessionId: string; label: string; host: string }>
  activeSession: string | null
  commandHistory: string[]
  terminalOutput: string
  loading: boolean
  error: string | null
  setConnections: (connections: Array<{ sessionId: string; label: string; host: string }>) => void
  addConnection: (conn: { sessionId: string; label: string; host: string }) => void
  removeConnection: (sessionId: string) => void
  setActiveSession: (id: string | null) => void
  addCommandHistory: (cmd: string) => void
  setTerminalOutput: (output: string) => void
  appendTerminalOutput: (output: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  connections: [],
  activeSession: null,
  commandHistory: [],
  terminalOutput: '',
  loading: false,
  error: null
}

export const useSshStore = create<SshStore>((set) => ({
  ...initialState,
  setConnections: (connections) => set({ connections }),
  addConnection: (conn) => set((s) => ({ connections: [...s.connections, conn] })),
  removeConnection: (sessionId) => set((s) => ({
    connections: s.connections.filter((c) => c.sessionId !== sessionId),
    activeSession: s.activeSession === sessionId ? null : s.activeSession
  })),
  setActiveSession: (activeSession) => set({ activeSession }),
  addCommandHistory: (cmd) => set((s) => ({ commandHistory: [cmd, ...s.commandHistory].slice(0, 50) })),
  setTerminalOutput: (terminalOutput) => set({ terminalOutput }),
  appendTerminalOutput: (output) => set((s) => ({ terminalOutput: s.terminalOutput + output })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState)
}))
