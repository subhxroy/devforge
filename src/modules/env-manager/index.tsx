import { useCallback, useState } from 'react'
import { Database, Plus, Trash2, Save, FolderOpen, ToggleLeft, ToggleRight, KeyRound } from 'lucide-react'
import { useEnvStore } from '../../store/env'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'

export default function EnvManagerModule(): JSX.Element {
  const envFilePath = useEnvStore((s) => s.envFilePath)
  const entries = useEnvStore((s) => s.entries)
  const modified = useEnvStore((s) => s.modified)
  const loading = useEnvStore((s) => s.loading)
  const error = useEnvStore((s) => s.error)
  const setEnvFilePath = useEnvStore((s) => s.setEnvFilePath)
  const setEntries = useEnvStore((s) => s.setEntries)
  const setModified = useEnvStore((s) => s.setModified)
  const setLoading = useEnvStore((s) => s.setLoading)
  const setError = useEnvStore((s) => s.setError)
  const addEntry = useEnvStore((s) => s.addEntry)
  const updateEntry = useEnvStore((s) => s.updateEntry)
  const removeEntry = useEnvStore((s) => s.removeEntry)
  const toggleEntry = useEnvStore((s) => s.toggleEntry)

  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')

  const handleOpen = async () => {
    try {
      const result = await window.devforge.trpc.query('dialog:open-file', null)
      if (result) {
        const path = extractData<string>(result)
        if (!path.endsWith('.env')) {
          setError('Please select a .env file')
          return
        }
        setEnvFilePath(path)
        loadFile(path)
      }
    } catch {}
  }

  const loadFile = useCallback(async (path: string) => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.devforge.trpc.query('env:read-file', { filePath: path })
      if (isError(result)) throw new Error(result.error.message)
      setEntries(extractData(result))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSave = async () => {
    if (!envFilePath) return
    setLoading(true)
    setError(null)
    try {
      const result = await window.devforge.trpc.mutate('env:write-file', { filePath: envFilePath, entries })
      if (isError(result)) throw new Error(result.error.message)
      setModified(false)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    if (!newKey.trim()) return
    addEntry({ key: newKey.trim(), value: newValue, enabled: true })
    setNewKey('')
    setNewValue('')
  }

  const handleGenerateValue = async () => {
    try {
      const result = await window.devforge.trpc.mutate('env:generate-value', { type: 'random-hex', length: 32 })
      if (isError(result)) throw new Error(result.error.message)
      setNewValue(extractData(result))
    } catch {}
  }

  const handleGenerateSecret = async () => {
    try {
      const result = await window.devforge.trpc.mutate('env:generate-value', { type: 'base64', length: 32 })
      if (isError(result)) throw new Error(result.error.message)
      setNewValue(extractData(result))
    } catch {}
  }

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <button onClick={handleOpen} className="btn-ghost text-xs">
          <FolderOpen size={14} /> Open .env
        </button>
        {envFilePath && (
          <>
            <span className="text-xs text-devforge-text-muted truncate max-w-[200px]">{envFilePath}</span>
            <div className="flex-1" />
            {modified && (
              <button onClick={handleSave} className="btn-primary text-xs" disabled={loading}>
                <Save size={14} /> Save Changes
              </button>
            )}
            {loading && <Spinner size={14} />}
          </>
        )}
      </div>

      {error && (
        <div className="px-4 py-2 text-xs text-level-error bg-level-error/10 border-b border-devforge-border">{error}</div>
      )}

      {!envFilePath ? (
        <div className="flex-1 flex items-center justify-center text-devforge-text-muted">
          <div className="text-center">
            <Database size={32} className="mx-auto opacity-30 mb-2" />
            <div className="text-sm font-medium mb-1">Environment Variables</div>
            <div className="text-xs">Open a .env file to view and edit environment variables</div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="p-3 border-b border-devforge-border bg-devforge-surface/30">
            <div className="flex gap-2 items-end">
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-[10px] text-devforge-text-muted">Key</label>
                <input
                  className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="VARIABLE_NAME"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
                />
              </div>
              <div className="flex-[2] flex flex-col gap-1">
                <label className="text-[10px] text-devforge-text-muted">Value</label>
                <input
                  className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="value"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
                />
              </div>
              <div className="flex gap-1">
                <button onClick={handleGenerateValue} className="btn-ghost text-[10px]" title="Generate hex">
                  <KeyRound size={12} />
                </button>
                <button onClick={handleGenerateSecret} className="btn-ghost text-[10px]" title="Generate secret">
                  <KeyRound size={12} className="text-yellow-400" />
                </button>
              </div>
              <button onClick={handleAdd} className="btn-primary text-xs h-8" disabled={!newKey.trim()}>
                <Plus size={14} /> Add
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            {entries.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-xs text-devforge-text-muted">
                No entries in this .env file
              </div>
            ) : (
              <div className="space-y-0">
                {entries.map((entry, i) => (
                  entry.comment ? (
                    <div key={i} className="px-4 py-1.5 text-[10px] text-devforge-text-muted italic bg-devforge-bg/30">
                      {entry.comment}
                    </div>
                  ) : (
                    <div key={i} className={`flex items-center gap-2 px-4 py-1.5 text-xs border-b border-devforge-border/30 hover:bg-devforge-hover/30 ${!entry.enabled ? 'opacity-40' : ''}`}>
                      <button onClick={() => toggleEntry(i)} className="btn-ghost p-0.5" title={entry.enabled ? 'Disable' : 'Enable'}>
                        {entry.enabled ? <ToggleRight size={14} className="text-blue-400" /> : <ToggleLeft size={14} />}
                      </button>
                      <input
                        className="w-48 bg-transparent border-b border-transparent hover:border-devforge-border focus:border-blue-500 px-1 py-0.5 text-xs text-devforge-text font-mono outline-none truncate"
                        value={entry.key}
                        onChange={(e) => updateEntry(i, { ...entry, key: e.target.value })}
                      />
                      <span className="text-devforge-text-muted">=</span>
                      <input
                        className="flex-1 bg-transparent border-b border-transparent hover:border-devforge-border focus:border-blue-500 px-1 py-0.5 text-xs text-devforge-text font-mono outline-none"
                        value={entry.value}
                        onChange={(e) => updateEntry(i, { ...entry, value: e.target.value })}
                      />
                      <button onClick={() => removeEntry(i)} className="btn-ghost p-0.5 opacity-0 hover:opacity-100" title="Remove">
                        <Trash2 size={10} className="text-red-400" />
                      </button>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
