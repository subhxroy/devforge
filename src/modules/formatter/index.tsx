import { useCallback, useState } from 'react'
import { ArrowLeftRight, FileCheck, AlertTriangle } from 'lucide-react'
import { useFormatStore } from '../../store/format'
import Tabs from '../../components/ui/Tabs'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'
import type { FormatDataFormat } from '../../../shared/types'

const FORMATS: FormatDataFormat[] = ['json', 'yaml', 'xml']

const FORMATTER_TABS = [
  { id: 'input', label: 'Input' },
  { id: 'output', label: 'Output' }
]
const FORMAT_LABELS: Record<FormatDataFormat, string> = {
  json: 'JSON', yaml: 'YAML', xml: 'XML'
}

export default function FormatterModule(): JSX.Element {
  const inputContent = useFormatStore((s) => s.inputContent)
  const outputContent = useFormatStore((s) => s.outputContent)
  const inputFormat = useFormatStore((s) => s.inputFormat)
  const outputFormat = useFormatStore((s) => s.outputFormat)
  const indentSize = useFormatStore((s) => s.indentSize)
  const loading = useFormatStore((s) => s.loading)
  const error = useFormatStore((s) => s.error)
  const setInputContent = useFormatStore((s) => s.setInputContent)
  const setOutputContent = useFormatStore((s) => s.setOutputContent)
  const setInputFormat = useFormatStore((s) => s.setInputFormat)
  const setOutputFormat = useFormatStore((s) => s.setOutputFormat)
  const setIndentSize = useFormatStore((s) => s.setIndentSize)
  const setLoading = useFormatStore((s) => s.setLoading)
  const setError = useFormatStore((s) => s.setError)
  const swapFormats = useFormatStore((s) => s.swapFormats)

  const [validationMsg, setValidationMsg] = useState<{ valid: boolean; errors: string[] } | null>(null)
  const [activeTab, setActiveTab] = useState('input')

  const formatContent = useCallback(async () => {
    if (!inputContent.trim()) return
    setLoading(true)
    setError(null)
    setValidationMsg(null)
    try {
      const result = await window.devforge.trpc.mutate('format:process', {
        content: inputContent,
        inputFormat,
        outputFormat,
        options: { indentSize }
      })
      if (isError(result)) throw new Error(result.error.message)
      const data = extractData<{ result: string; error?: string }>(result)
      if (data.error) {
        setError(data.error)
      } else {
        setOutputContent(data.result)
        setActiveTab('output')
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [inputContent, inputFormat, outputFormat, indentSize])

  const validate = useCallback(async () => {
    if (!inputContent.trim()) return
    setLoading(true)
    try {
      const result = await window.devforge.trpc.mutate('format:validate', { content: inputContent, format: inputFormat })
      if (isError(result)) throw new Error(result.error.message)
      setValidationMsg(extractData(result))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [inputContent, inputFormat])

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <div className="flex items-center gap-2 text-xs">
          <select
            className="bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-xs text-devforge-text"
            value={inputFormat}
            onChange={(e) => setInputFormat(e.target.value as FormatDataFormat)}
          >
            {FORMATS.map((f) => <option key={f} value={f}>{FORMAT_LABELS[f]}</option>)}
          </select>
          <button onClick={swapFormats} className="btn-ghost p-1">
            <ArrowLeftRight size={14} />
          </button>
          <select
            className="bg-devforge-bg border border-devforge-border rounded px-2 py-1 text-xs text-devforge-text"
            value={outputFormat}
            onChange={(e) => setOutputFormat(e.target.value as FormatDataFormat)}
          >
            {FORMATS.map((f) => <option key={f} value={f}>{FORMAT_LABELS[f]}</option>)}
          </select>
          <span className="text-devforge-text-muted">Indent:</span>
          <select
            className="bg-devforge-bg border border-devforge-border rounded px-1 py-1 text-xs text-devforge-text w-16"
            value={indentSize}
            onChange={(e) => setIndentSize(Number(e.target.value))}
          >
            {[2, 4, 8].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="flex-1" />
        <button onClick={validate} className="btn-ghost text-xs" disabled={!inputContent || loading}>
          <FileCheck size={14} /> Validate
        </button>
        <button onClick={formatContent} className="btn-primary text-xs" disabled={!inputContent || loading}>
          {loading ? <Spinner size={12} /> : null} Convert
        </button>
      </div>

      {validationMsg && (
        <div className={`px-4 py-1.5 text-xs border-b border-devforge-border flex items-center gap-2 ${
          validationMsg.valid ? 'text-green-400 bg-green-900/10' : 'text-level-error bg-level-error/10'
        }`}>
          {validationMsg.valid ? <FileCheck size={12} /> : <AlertTriangle size={12} />}
          {validationMsg.valid ? 'Valid syntax' : validationMsg.errors.join('; ')}
        </div>
      )}

      {error && (
        <div className="px-4 py-1.5 text-xs text-level-error bg-level-error/10 border-b border-devforge-border">{error}</div>
      )}

      <Tabs tabs={FORMATTER_TABS} activeTab={activeTab} onChange={setActiveTab} />

      <div className="flex-1 flex min-h-0">
        {activeTab === 'input' && (
          <textarea
            className="flex-1 bg-devforge-bg p-4 text-xs font-mono text-devforge-text resize-none outline-none border-none"
            value={inputContent}
            onChange={(e) => setInputContent(e.target.value)}
            placeholder={`Paste your ${FORMAT_LABELS[inputFormat]} content here...`}
            spellCheck={false}
          />
        )}
        {activeTab === 'output' && (
          <textarea
            className="flex-1 bg-devforge-bg p-4 text-xs font-mono text-devforge-text resize-none outline-none border-none"
            value={outputContent}
            readOnly
            placeholder="Output will appear here..."
            spellCheck={false}
          />
        )}
      </div>
    </div>
  )
}
