import { useState } from 'react'
import { Terminal, Plug, Play, X } from 'lucide-react'
import { useSshStore } from '../../store/ssh'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'

export default function SshModule(): JSX.Element {
  const connections = useSshStore((s) => s.connections)
  const activeSession = useSshStore((s) => s.activeSession)
  const terminalOutput = useSshStore((s) => s.terminalOutput)
  const loading = useSshStore((s) => s.loading)
  const error = useSshStore((s) => s.error)
  const addConnection = useSshStore((s) => s.addConnection)
  const removeConnection = useSshStore((s) => s.removeConnection)
  const setActiveSession = useSshStore((s) => s.setActiveSession)
  const setTerminalOutput = useSshStore((s) => s.setTerminalOutput)
  const appendTerminalOutput = useSshStore((s) => s.appendTerminalOutput)
  const addCommandHistory = useSshStore((s) => s.addCommandHistory)
  const setLoading = useSshStore((s) => s.setLoading)
  const setError = useSshStore((s) => s.setError)

  const [showConnect, setShowConnect] = useState(true)
  const [host, setHost] = useState('')
  const [port, setPort] = useState('22')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authMethod, setAuthMethod] = useState<'password' | 'key'>('password')
  const [keyPath, setKeyPath] = useState('')
  const [command, setCommand] = useState('')

  const handleConnect = async () => {
    if (!host || !username) return
    setLoading(true)
    setError(null)
    try {
      const result = await window.devforge.trpc.mutate('ssh:connect', {
        host,
        port: parseInt(port) || 22,
        username,
        authMethod,
        password: authMethod === 'password' ? password : undefined,
        keyPath: authMethod === 'key' ? keyPath : undefined
      })
      if (isError(result)) throw new Error(result.error.message)
      const data = extractData<{ sessionId: string }>(result)
      addConnection({ sessionId: data.sessionId, label: `${username}@${host}`, host })
      setActiveSession(data.sessionId)
      setShowConnect(false)
      setTerminalOutput(`Connected to ${username}@${host}:${port}\n\n`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleDisconnect = async () => {
    if (!activeSession) return
    try {
      await window.devforge.trpc.mutate('ssh:disconnect', { sessionId: activeSession })
      removeConnection(activeSession)
      setActiveSession(null)
      setTerminalOutput('')
    } catch {}
  }

  const handleExecute = async () => {
    if (!activeSession || !command.trim()) return
    addCommandHistory(command)
    appendTerminalOutput(`$ ${command}\n`)
    setLoading(true)
    try {
      const result = await window.devforge.trpc.mutate('ssh:execute', { sessionId: activeSession, command })
      if (isError(result)) throw new Error(result.error.message)
      const data = extractData<{ stdout: string; stderr: string; exitCode: number }>(result)
      if (data.stdout) appendTerminalOutput(data.stdout)
      if (data.stderr) appendTerminalOutput(data.stderr)
      appendTerminalOutput(`\n[Exit code: ${data.exitCode}]\n\n`)
    } catch (err) {
      appendTerminalOutput(`Error: ${(err as Error).message}\n`)
    } finally {
      setLoading(false)
      setCommand('')
    }
  }

  const activeConn = connections.find((c) => c.sessionId === activeSession)

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <button onClick={() => setShowConnect(!showConnect)} className="btn-ghost text-xs">
          <Plug size={14} /> New Connection
        </button>
        {connections.length > 0 && (
          <select
            className="bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-xs text-devforge-text w-40"
            value={activeSession || ''}
            onChange={(e) => {
              setActiveSession(e.target.value || null)
              setTerminalOutput('')
            }}
          >
            {connections.map((c) => (
              <option key={c.sessionId} value={c.sessionId}>{c.label}</option>
            ))}
          </select>
        )}
        {activeSession && (
          <button onClick={handleDisconnect} className="btn-ghost text-xs">
            <X size={14} className="text-red-400" /> Disconnect
          </button>
        )}
        <div className="flex-1" />
        {loading && <Spinner size={14} />}
      </div>

      {showConnect && (
        <div className="p-4 border-b border-devforge-border bg-devforge-surface/50 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-devforge-text-muted">Host</label>
              <input
                className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="192.168.1.1"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-devforge-text-muted">Port</label>
              <input
                className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                placeholder="22"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-devforge-text-muted">Username</label>
              <input
                className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="root"
              />
            </div>
          </div>
          <div className="flex gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-devforge-text-muted">Auth Method</label>
              <select
                className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text"
                value={authMethod}
                onChange={(e) => setAuthMethod(e.target.value as any)}
              >
                <option value="password">Password</option>
                <option value="key">Private Key</option>
              </select>
            </div>
            {authMethod === 'password' ? (
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-[10px] text-devforge-text-muted">Password</label>
                <input
                  type="password"
                  className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-[10px] text-devforge-text-muted">Private Key Path</label>
                <input
                  className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                  value={keyPath}
                  onChange={(e) => setKeyPath(e.target.value)}
                  placeholder="/home/user/.ssh/id_rsa"
                />
              </div>
            )}
            <button onClick={handleConnect} className="btn-primary text-xs h-8" disabled={loading || !host || !username}>
              <Plug size={14} /> Connect
            </button>
          </div>
          {error && <div className="text-xs text-level-error">{error}</div>}
        </div>
      )}

      {!activeSession ? (
        <div className="flex-1 flex items-center justify-center text-devforge-text-muted">
          <div className="text-center">
            <Terminal size={32} className="mx-auto opacity-30 mb-2" />
            <div className="text-sm font-medium mb-1">No Connection</div>
            <div className="text-xs">Connect to a remote server to execute commands</div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-3 py-1.5 bg-devforge-bg border-b border-devforge-border text-[10px] text-green-400 font-mono flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            Connected: {activeConn?.label}
          </div>
          <div
            className="flex-1 overflow-auto p-3 font-mono text-xs text-green-400 bg-black/60 whitespace-pre-wrap"
            style={{ backgroundColor: '#0a0a0a' }}
          >
            {terminalOutput || 'Connected. Type a command below.\n'}
          </div>
          <div className="flex gap-2 p-3 border-t border-devforge-border bg-devforge-surface/50">
            <input
              className="flex-1 bg-devforge-bg border border-devforge-border rounded px-3 py-1.5 text-xs text-green-400 font-mono"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="$ Enter command..."
              onKeyDown={(e) => { if (e.key === 'Enter') handleExecute() }}
              style={{ backgroundColor: '#0a0a0a' }}
            />
            <button onClick={handleExecute} className="btn-primary text-xs" disabled={loading || !command.trim()}>
              <Play size={14} /> Run
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
