import { useCallback, useState } from 'react'
import { Send, Plus, Trash2 } from 'lucide-react'
import { useApiStore } from '../../store/api'
import Tabs from '../../components/ui/Tabs'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'
import type { HttpMethod, AuthType } from '../../../shared/types'

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']

const RESPONSE_TABS = [
  { id: 'body', label: 'Response Body' },
  { id: 'headers', label: 'Headers' },
  { id: 'timings', label: 'Timings' }
]

const STATUS_COLORS: Record<string, string> = {
  '2': 'text-green-400',
  '3': 'text-blue-400',
  '4': 'text-yellow-400',
  '5': 'text-red-400'
}

export default function ApiClientModule(): JSX.Element {
  const sending = useApiStore((s) => s.sending)
  const response = useApiStore((s) => s.response)
  const error = useApiStore((s) => s.error)
  const setResponse = useApiStore((s) => s.setResponse)
  const setSending = useApiStore((s) => s.setSending)
  const setError = useApiStore((s) => s.setError)

  const [method, setMethod] = useState<HttpMethod>('GET')
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/todos/1')
  const [headers, setHeaders] = useState<Array<{ key: string; value: string }>>([{ key: '', value: '' }])
  const [body, setBody] = useState('')
  const [bodyType, setBodyType] = useState<'none' | 'json' | 'xml' | 'text' | 'form'>('none')
  const [authType, setAuthType] = useState<AuthType>('none')
  const [authToken, setAuthToken] = useState('')
  const [activeTab, setActiveTab] = useState('body')

  const sendRequest = useCallback(async () => {
    setSending(true)
    setError(null)
    setResponse(null)
    try {
      const headerObj: Record<string, string> = {}
      headers.forEach((h) => { if (h.key) headerObj[h.key] = h.value })

      const result = await window.devforge.trpc.mutate('api:send-request', {
        method,
        url,
        headers: headerObj,
        body: bodyType !== 'none' ? body : undefined,
        bodyType,
        auth: { type: authType, ...(authType === 'bearer' ? { token: authToken } : {}) }
      })
      if (isError(result)) throw new Error(result.error.message)
      setResponse(extractData(result))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSending(false)
    }
  }, [method, url, headers, body, bodyType, authType, authToken])

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <span className="text-xs font-medium text-devforge-text-muted">API Client</span>
      </div>

      <div className="p-4 border-b border-devforge-border space-y-3">
        <div className="flex gap-2">
          <select
            className={`px-2 py-1.5 text-xs font-mono rounded border ${
              method === 'GET' ? 'text-green-400' :
              method === 'POST' ? 'text-blue-400' :
              method === 'DELETE' ? 'text-red-400' :
              method === 'PUT' || method === 'PATCH' ? 'text-yellow-400' :
              'text-devforge-text'
            } bg-devforge-bg border-devforge-border`}
            value={method}
            onChange={(e) => setMethod(e.target.value as HttpMethod)}
          >
            {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <input
            className="flex-1 bg-devforge-bg border border-devforge-border rounded px-3 py-1.5 text-xs text-devforge-text font-mono"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.example.com/endpoint"
          />
          <button onClick={sendRequest} className="btn-primary text-xs" disabled={sending || !url}>
            <Send size={14} /> {sending ? 'Sending...' : 'Send'}
          </button>
        </div>

        <div className="flex gap-4">
          <select
            className="bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-[10px] text-devforge-text"
            value={authType}
            onChange={(e) => setAuthType(e.target.value as AuthType)}
          >
            <option value="none">No Auth</option>
            <option value="bearer">Bearer Token</option>
            <option value="basic">Basic Auth</option>
            <option value="api-key">API Key</option>
          </select>
          {authType === 'bearer' && (
            <input
              className="flex-1 max-w-xs bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-xs text-devforge-text font-mono"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              placeholder="Bearer token..."
            />
          )}
          <select
            className="bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-[10px] text-devforge-text"
            value={bodyType}
            onChange={(e) => setBodyType(e.target.value as any)}
          >
            <option value="none">No Body</option>
            <option value="json">JSON</option>
            <option value="xml">XML</option>
            <option value="text">Text</option>
            <option value="form">Form</option>
          </select>
        </div>

        {bodyType !== 'none' && (
          <textarea
            className="w-full h-24 bg-devforge-bg border border-devforge-border rounded px-3 py-1.5 text-xs text-devforge-text font-mono resize-none"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={bodyType === 'json' ? '{\n  "key": "value"\n}' : 'Request body...'}
          />
        )}

        <div className="space-y-1">
          <div className="text-[10px] text-devforge-text-muted font-medium">Headers</div>
          {headers.map((h, i) => (
            <div key={i} className="flex gap-2">
              <input
                className="flex-1 max-w-[200px] bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-xs text-devforge-text font-mono"
                value={h.key}
                onChange={(e) => {
                  const hdrs = [...headers]
                  hdrs[i].key = e.target.value
                  setHeaders(hdrs)
                }}
                placeholder="Header name"
              />
              <input
                className="flex-1 bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-xs text-devforge-text font-mono"
                value={h.value}
                onChange={(e) => {
                  const hdrs = [...headers]
                  hdrs[i].value = e.target.value
                  setHeaders(hdrs)
                }}
                placeholder="Value"
              />
              <button onClick={() => setHeaders(headers.filter((_, j) => j !== i))} className="btn-ghost text-xs p-1">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <button onClick={() => setHeaders([...headers, { key: '', value: '' }])} className="btn-ghost text-[10px]">
            <Plus size={10} /> Add Header
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        {sending && (
          <div className="flex items-center gap-2 px-4 py-2 text-xs text-devforge-text-muted">
            <Spinner size={12} /> Sending request...
          </div>
        )}
        {error && (
          <div className="px-4 py-2 text-xs text-level-error bg-level-error/10 border-b border-devforge-border">{error}</div>
        )}
        {response ? (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center gap-3 px-4 py-2 border-b border-devforge-border bg-devforge-surface/30">
              <span className={`text-sm font-bold font-mono ${STATUS_COLORS[String(response.status).charAt(0)] || 'text-devforge-text'}`}>
                {response.status} {response.statusText}
              </span>
              <span className="text-[10px] text-devforge-text-muted">{formatSize2(response.size)}</span>
              <span className="text-[10px] text-devforge-text-muted">{response.timings.total}ms</span>
            </div>
            <Tabs tabs={RESPONSE_TABS} activeTab={activeTab} onChange={setActiveTab} />
            <div className="flex-1 overflow-auto p-4">
              {activeTab === 'body' && (
                <pre className="text-xs font-mono text-devforge-text whitespace-pre-wrap">{tryFormatJson(response.body)}</pre>
              )}
              {activeTab === 'headers' && (
                <div className="space-y-1">
                  {Object.entries(response.headers).map(([k, v]) => (
                    <div key={k} className="flex gap-2 text-xs">
                      <span className="text-devforge-text-muted font-medium">{k}:</span>
                      <span className="text-devforge-text">{v}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'timings' && (
                <div className="space-y-1 text-xs">
                  {Object.entries(response.timings).filter(([_, v]) => v != null).map(([k, v]) => (
                    <div key={k} className="flex gap-2 text-xs">
                      <span className="text-devforge-text-muted w-20">{k}:</span>
                      <span className="text-devforge-text font-mono">{v}ms</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-devforge-text-muted text-xs">
            Send a request to see the response
          </div>
        )}
      </div>
    </div>
  )
}

function formatSize2(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

function tryFormatJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}
