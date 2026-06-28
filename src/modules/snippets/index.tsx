import { useCallback, useState } from 'react'
import { Terminal, Plus, Search, Copy, Trash2, Play, Variable } from 'lucide-react'
import { useSnippetsStore } from '../../store/snippets'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'

const ALL_TAGS = ['All', 'git', 'docker', 'postgres', 'bash', 'node', 'react', 'linux']

export default function SnippetsModule(): JSX.Element {
  const snippets = useSnippetsStore((s) => s.snippets)
  const activeTag = useSnippetsStore((s) => s.activeTag)
  const searchQuery = useSnippetsStore((s) => s.searchQuery)
  const loading = useSnippetsStore((s) => s.loading)
  const error = useSnippetsStore((s) => s.error)
  const setSnippets = useSnippetsStore((s) => s.setSnippets)
  const setActiveTag = useSnippetsStore((s) => s.setActiveTag)
  const setSearchQuery = useSnippetsStore((s) => s.setSearchQuery)
  const setLoading = useSnippetsStore((s) => s.setLoading)
  const setError = useSnippetsStore((s) => s.setError)

  const [editId, setEditId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editCommand, setEditCommand] = useState('')
  const [editTags, setEditTags] = useState('')
  const [showNew, setShowNew] = useState(false)

  const loadSnippets = useCallback(async (tag?: string, search?: string) => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.devforge.trpc.query('snippets:list', { tag: tag === 'All' ? undefined : tag, search: search || undefined })
      if (isError(result)) throw new Error(result.error.message)
      setSnippets(extractData(result))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleTagChange = (tag: string) => {
    setActiveTag(tag)
    loadSnippets(tag, searchQuery)
  }

  const handleSearchChange = (q: string) => {
    setSearchQuery(q)
    loadSnippets(activeTag, q)
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const result = await window.devforge.trpc.mutate('snippets:save', {
        id: editId || '',
        title: editTitle,
        description: editDesc,
        command: editCommand,
        tags: editTags.split(',').map((t) => t.trim()).filter(Boolean),
        language: 'bash',
        variables: [],
        createdAt: Date.now(),
        useCount: 0
      })
      if (isError(result)) throw new Error(result.error.message)
      setEditId(null)
      setShowNew(false)
      loadSnippets(activeTag, searchQuery)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const result = await window.devforge.trpc.mutate('snippets:delete', { id })
      if (isError(result)) throw new Error(result.error.message)
      loadSnippets(activeTag, searchQuery)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const handleCopy = (cmd: string) => {
    navigator.clipboard.writeText(cmd)
  }

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <button onClick={() => { setShowNew(true); setEditId(null); setEditTitle(''); setEditDesc(''); setEditCommand(''); setEditTags('') }} className="btn-ghost text-xs">
          <Plus size={14} /> New Snippet
        </button>
        <div className="flex-1" />
        {loading && <Spinner size={14} />}
      </div>

      <div className="flex gap-2 px-4 py-2 border-b border-devforge-border">
        <div className="flex gap-1 flex-wrap">
          {ALL_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => handleTagChange(tag)}
              className={`px-2 py-1 text-[10px] rounded transition-colors ${
                activeTag === tag ? 'bg-blue-500/20 text-blue-400' : 'text-devforge-text-muted hover:text-devforge-text hover:bg-devforge-hover'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="relative w-48">
          <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-devforge-text-muted" />
          <input
            className="w-full bg-devforge-bg border border-devforge-border rounded pl-7 pr-2 py-1 text-xs text-devforge-text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search snippets..."
          />
        </div>
      </div>

      {error && <div className="px-4 py-2 text-xs text-level-error bg-level-error/10 border-b border-devforge-border">{error}</div>}

      {(showNew || editId) && (
        <div className="p-4 border-b border-devforge-border bg-devforge-surface/50 space-y-2">
          <div className="flex gap-3">
            <input
              className="flex-1 bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Snippet title"
            />
            <input
              className="flex-1 bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text"
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
              placeholder="Tags (comma separated)"
            />
          </div>
          <input
            className="w-full bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text"
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            placeholder="Description"
          />
          <textarea
            className="w-full h-20 bg-devforge-bg border border-devforge-border rounded px-2 py-1.5 text-xs text-devforge-text font-mono resize-none"
            value={editCommand}
            onChange={(e) => setEditCommand(e.target.value)}
            placeholder="Command..."
          />
          <div className="flex gap-2">
            <button onClick={handleSave} className="btn-primary text-xs" disabled={!editTitle || !editCommand}>
              <Play size={12} /> Save
            </button>
            <button onClick={() => { setShowNew(false); setEditId(null) }} className="btn-ghost text-xs">Cancel</button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto p-3">
        {snippets.length === 0 && !loading ? (
          <div className="flex items-center justify-center h-32 text-xs text-devforge-text-muted">
            No snippets found. Create one to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {snippets.map((snippet) => (
              <div
                key={snippet.id}
                className="border border-devforge-border rounded-lg p-3 hover:bg-devforge-hover/30 transition-colors cursor-pointer group"
                onClick={() => {
                  setEditId(snippet.id)
                  setEditTitle(snippet.title)
                  setEditDesc(snippet.description)
                  setEditCommand(snippet.command)
                  setEditTags(snippet.tags.join(', '))
                  setShowNew(true)
                }}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Terminal size={12} className="text-devforge-text-muted flex-shrink-0" />
                    <span className="text-xs font-medium text-devforge-text truncate">{snippet.title}</span>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button onClick={(e) => { e.stopPropagation(); handleCopy(snippet.command) }} className="btn-ghost p-1" title="Copy">
                      <Copy size={10} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(snippet.id) }} className="btn-ghost p-1" title="Delete">
                      <Trash2 size={10} className="text-red-400" />
                    </button>
                  </div>
                </div>
                {snippet.description && (
                  <div className="text-[10px] text-devforge-text-muted mb-1.5 line-clamp-1">{snippet.description}</div>
                )}
                <pre className="text-[10px] font-mono text-devforge-text bg-devforge-bg rounded px-2 py-1 overflow-x-auto">{snippet.command}</pre>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex gap-1">
                    {snippet.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="px-1.5 py-0.5 rounded bg-devforge-bg text-[9px] text-devforge-text-muted">{tag}</span>
                    ))}
                  </div>
                  <div className="flex-1" />
                  {snippet.useCount > 0 && (
                    <span className="text-[9px] text-devforge-text-muted">{snippet.useCount} uses</span>
                  )}
                  {snippet.variables.length > 0 && (
                    <Variable size={10} className="text-devforge-text-muted" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
