import { useCallback, useState } from 'react'
import { Database, Play, Table, History, Plus } from 'lucide-react'
import { useDbStore } from '../../store/db'
import Tabs from '../../components/ui/Tabs'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'

const DB_TABS = [
  { id: 'query', label: 'Query' },
  { id: 'schema', label: 'Schema' },
  { id: 'history', label: 'History' }
]

export default function DatabaseModule(): JSX.Element {
  const connections = useDbStore((s) => s.connections)
  const activeConnection = useDbStore((s) => s.activeConnection)
  const tables = useDbStore((s) => s.tables)
  const columns = useDbStore((s) => s.columns)
  const queryResult = useDbStore((s) => s.queryResult)
  const queryHistory = useDbStore((s) => s.queryHistory)
  const loading = useDbStore((s) => s.loading)
  const error = useDbStore((s) => s.error)
  const setConnections = useDbStore((s) => s.setConnections)
  const setActiveConnection = useDbStore((s) => s.setActiveConnection)
  const setTables = useDbStore((s) => s.setTables)
  const setColumns = useDbStore((s) => s.setColumns)
  const setQueryResult = useDbStore((s) => s.setQueryResult)
  const addQueryHistory = useDbStore((s) => s.addQueryHistory)
  const setLoading = useDbStore((s) => s.setLoading)
  const setError = useDbStore((s) => s.setError)

  const [showConnect, setShowConnect] = useState(false)
  const [sql, setSql] = useState('')
  const [connType, setConnType] = useState<'sqlite' | 'postgresql' | 'mysql'>('sqlite')
  const [connStr, setConnStr] = useState('')
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('query')

  const handleConnect = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.devforge.trpc.mutate('db:connect', {
        type: connType,
        connectionString: connStr || undefined,
        nickname: connType
      })
      if (isError(result)) throw new Error(result.error.message)
      const data = extractData<{ connectionId: string }>(result)
      const newConn = { id: data.connectionId, nickname: connStr ? connStr.split('/').pop() || connType : connType, type: connType }
      setConnections([...connections, newConn])
      setActiveConnection(data.connectionId)
      setShowConnect(false)
      loadTables(data.connectionId)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const loadTables = useCallback(async (connId: string) => {
    setLoading(true)
    try {
      const result = await window.devforge.trpc.query('db:get-tables', { connectionId: connId })
      if (isError(result)) throw new Error(result.error.message)
      setTables(extractData(result))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadSchema = useCallback(async (table: string) => {
    if (!activeConnection) return
    setLoading(true)
    try {
      const result = await window.devforge.trpc.query('db:get-schema', { connectionId: activeConnection, table })
      if (isError(result)) throw new Error(result.error.message)
      setColumns(extractData(result))
      setSelectedTable(table)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [activeConnection])

  const runQuery = async () => {
    if (!activeConnection || !sql.trim()) return
    setLoading(true)
    setError(null)
    try {
      const result = await window.devforge.trpc.mutate('db:query', { connectionId: activeConnection, sql })
      if (isError(result)) throw new Error(result.error.message)
      setQueryResult(extractData(result))
      addQueryHistory(sql)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <button onClick={() => setShowConnect(!showConnect)} className="btn-ghost text-xs">
          <Plus size={14} /> Connect
        </button>
        {connections.length > 0 && (
          <select
            className="bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-xs text-devforge-text w-40"
            value={activeConnection || ''}
            onChange={(e) => {
              setActiveConnection(e.target.value)
              if (e.target.value) loadTables(e.target.value)
            }}
          >
            {connections.map((c) => (
              <option key={c.id} value={c.id}>{c.nickname} ({c.type})</option>
            ))}
          </select>
        )}
        {loading && <Spinner size={14} />}
      </div>

      {showConnect && (
        <div className="p-4 border-b border-devforge-border bg-devforge-surface/50">
          <div className="flex gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-devforge-text-muted">Type</label>
              <select
                className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs"
                value={connType}
                onChange={(e) => setConnType(e.target.value as any)}
              >
                <option value="sqlite">SQLite</option>
                <option value="postgresql">PostgreSQL</option>
                <option value="mysql">MySQL</option>
              </select>
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <label className="text-[10px] text-devforge-text-muted">Connection String / File Path</label>
              <input
                className="bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text w-full"
                value={connStr}
                onChange={(e) => setConnStr(e.target.value)}
                placeholder={connType === 'sqlite' ? '/path/to/database.sqlite' : 'postgresql://user:pass@host:5432/db'}
              />
            </div>
            <button onClick={handleConnect} className="btn-primary text-xs h-8" disabled={loading}>
              <Database size={14} /> Connect
            </button>
          </div>
          {error && <div className="text-xs text-level-error mt-2">{error}</div>}
        </div>
      )}

      {!activeConnection ? (
        <div className="flex-1 flex items-center justify-center text-devforge-text-muted">
          <div className="text-center">
            <Database size={32} className="mx-auto opacity-30 mb-2" />
            <div className="text-sm font-medium mb-1">No Connection</div>
            <div className="text-xs">Connect to a database to browse its schema</div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          <div className="w-56 border-r border-devforge-border flex flex-col bg-devforge-surface/30 flex-shrink-0">
            <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-devforge-text-muted font-medium">Tables</div>
            <div className="flex-1 overflow-auto">
              {tables.map((table) => (
                <button
                  key={table.name}
                  onClick={() => loadSchema(table.name)}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-devforge-hover transition-colors ${
                    selectedTable === table.name ? 'bg-devforge-hover text-devforge-text' : 'text-devforge-text-muted'
                  }`}
                >
                  <Table size={12} />
                  <span className="truncate flex-1 text-left">{table.name}</span>
                  {table.rowCount != null && <span className="text-[10px] text-devforge-text-muted">{table.rowCount}</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col min-w-0">
            <Tabs
              tabs={DB_TABS}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
            {activeTab === 'query' && (
              <div className="flex-1 flex flex-col p-3 gap-3">
                <div className="flex gap-2">
                  <input
                    className="flex-1 bg-devforge-bg border border-devforge-border rounded px-3 py-1.5 text-xs text-devforge-text font-mono"
                    value={sql}
                    onChange={(e) => setSql(e.target.value)}
                    placeholder="SELECT * FROM users LIMIT 100"
                    onKeyDown={(e) => { if (e.key === 'Enter' && e.ctrlKey) runQuery() }}
                  />
                  <button onClick={runQuery} className="btn-primary text-xs" disabled={loading || !sql.trim()}>
                    <Play size={14} /> Run
                  </button>
                </div>
                {queryResult && (
                  <div className="flex-1 overflow-auto border border-devforge-border rounded">
                    <div className="bg-devforge-bg px-3 py-1.5 text-[10px] text-devforge-text-muted border-b border-devforge-border">
                      {queryResult.rowCount} rows in {queryResult.executionTime}ms
                    </div>
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-devforge-surface/50">
                          {queryResult.columns.map((col) => (
                            <th key={col} className="text-left px-3 py-1.5 text-devforge-text-muted font-medium border-b border-devforge-border">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {queryResult.rows.slice(0, 200).map((row, i) => (
                          <tr key={i} className="border-b border-devforge-border/50 hover:bg-devforge-hover">
                            {queryResult.columns.map((col) => (
                              <td key={col} className="px-3 py-1 text-devforge-text font-mono">{formatCell(row[col])}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'schema' && selectedTable && (
              <div className="flex-1 overflow-auto p-3">
                <div className="text-xs font-medium text-devforge-text mb-2">{selectedTable} Columns</div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-devforge-bg">
                      <th className="text-left px-3 py-1.5 text-devforge-text-muted font-medium border-b border-devforge-border">Name</th>
                      <th className="text-left px-3 py-1.5 text-devforge-text-muted font-medium border-b border-devforge-border">Type</th>
                      <th className="text-center px-3 py-1.5 text-devforge-text-muted font-medium border-b border-devforge-border">Nullable</th>
                      <th className="text-left px-3 py-1.5 text-devforge-text-muted font-medium border-b border-devforge-border">Default</th>
                      <th className="text-center px-3 py-1.5 text-devforge-text-muted font-medium border-b border-devforge-border">PK</th>
                    </tr>
                  </thead>
                  <tbody>
                    {columns.map((col) => (
                      <tr key={col.name} className="border-b border-devforge-border/50 hover:bg-devforge-hover">
                        <td className="px-3 py-1.5 text-devforge-text font-medium">{col.name}</td>
                        <td className="px-3 py-1.5 text-devforge-text font-mono">{col.type}</td>
                        <td className="px-3 py-1.5 text-center text-devforge-text-muted">{col.nullable ? '✓' : '—'}</td>
                        <td className="px-3 py-1.5 text-devforge-text-muted font-mono">{col.defaultValue || '—'}</td>
                        <td className="px-3 py-1.5 text-center text-yellow-400">{col.isPrimaryKey ? '✓' : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {activeTab === 'history' && (
              <div className="flex-1 overflow-auto p-3">
                {queryHistory.length === 0 ? (
                  <div className="text-xs text-devforge-text-muted text-center pt-8">No queries yet</div>
                ) : (
                  <div className="space-y-1">
                    {queryHistory.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => { setSql(q); setActiveTab('query') }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-devforge-text-muted hover:bg-devforge-hover rounded"
                      >
                        <History size={12} />
                        <span className="truncate">{q}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function formatCell(val: unknown): string {
  if (val === null) return 'NULL'
  if (typeof val === 'object') return JSON.stringify(val)
  return String(val)
}
