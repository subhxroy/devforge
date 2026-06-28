import { useCallback, useEffect, useRef, useState } from 'react'
import { Container, Play, Square, RotateCcw, Trash2, RefreshCw, HardDrive, Image } from 'lucide-react'
import { useDockerStore } from '../../store/docker'
import Tabs from '../../components/ui/Tabs'
import Spinner from '../../components/ui/Spinner'
import { extractData, isError } from '../../lib/trpc'

const DOCKER_TABS = [
  { id: 'containers', label: 'Containers' },
  { id: 'images', label: 'Images' },
  { id: 'volumes', label: 'Volumes' }
]

export default function DockerModule(): JSX.Element {
  const containers = useDockerStore((s) => s.containers)
  const images = useDockerStore((s) => s.images)
  const volumes = useDockerStore((s) => s.volumes)
  const loading = useDockerStore((s) => s.loading)
  const error = useDockerStore((s) => s.error)
  const setContainers = useDockerStore((s) => s.setContainers)
  const setImages = useDockerStore((s) => s.setImages)
  const setVolumes = useDockerStore((s) => s.setVolumes)
  const setLoading = useDockerStore((s) => s.setLoading)
  const setError = useDockerStore((s) => s.setError)

  const [activeTab, setActiveTab] = useState('containers')
  const intervalRef = useRef<number | null>(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [containersResult, imagesResult, volumesResult] = await Promise.all([
        window.devforge.trpc.query('docker:get-containers', null),
        window.devforge.trpc.query('docker:get-images', null),
        window.devforge.trpc.query('docker:get-volumes', null)
      ])
      if (isError(containersResult)) throw new Error(containersResult.error.message)
      if (isError(imagesResult)) throw new Error(imagesResult.error.message)
      if (isError(volumesResult)) throw new Error(volumesResult.error.message)
      setContainers(extractData(containersResult))
      setImages(extractData(imagesResult))
      setVolumes(extractData(volumesResult))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const containerAction = async (id: string, action: string) => {
    try {
      const result = await window.devforge.trpc.mutate('docker:container-action', { id, action })
      if (isError(result)) throw new Error(result.error.message)
      fetchAll()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  useEffect(() => {
    fetchAll()
    intervalRef.current = window.setInterval(fetchAll, 10000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  if (error && containers.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-devforge-text-muted p-6">
        <div className="text-center max-w-md">
          <Container size={32} className="mx-auto opacity-30 mb-2" />
          <div className="text-sm font-medium mb-1">Docker Not Available</div>
          <div className="text-xs mb-4">{error}</div>
          <button onClick={fetchAll} className="btn-primary mx-auto">
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 flex items-center gap-2 px-4 border-b border-devforge-border bg-devforge-surface flex-shrink-0">
        <Tabs tabs={DOCKER_TABS} activeTab={activeTab} onChange={setActiveTab} />
        <div className="flex-1" />
        <button onClick={fetchAll} className="btn-ghost text-xs" disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
        {loading && <Spinner size={14} />}
      </div>

      <div className="flex-1 overflow-auto">
        {error && <div className="px-4 py-2 text-xs text-level-error bg-level-error/10 border-b border-devforge-border">{error}</div>}

        {activeTab === 'containers' && (
          <div className="space-y-0">
            {containers.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-2.5 text-xs border-b border-devforge-border/50 hover:bg-devforge-hover/30">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  c.status === 'running' ? 'bg-green-500' :
                  c.status === 'paused' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="text-devforge-text font-medium truncate">{c.name}</div>
                  <div className="text-devforge-text-muted font-mono">{c.image}</div>
                </div>
                {c.ports && <div className="text-devforge-text-muted font-mono text-[10px] hidden md:block">{c.ports}</div>}
                <div className="flex gap-1">
                  {c.status !== 'running' && (
                    <button onClick={() => containerAction(c.id, 'start')} className="btn-ghost p-1" title="Start">
                      <Play size={12} className="text-green-400" />
                    </button>
                  )}
                  {c.status === 'running' && (
                    <button onClick={() => containerAction(c.id, 'stop')} className="btn-ghost p-1" title="Stop">
                      <Square size={12} className="text-yellow-400" />
                    </button>
                  )}
                  <button onClick={() => containerAction(c.id, 'restart')} className="btn-ghost p-1" title="Restart">
                    <RotateCcw size={12} />
                  </button>
                  <button onClick={() => containerAction(c.id, 'remove')} className="btn-ghost p-1" title="Remove">
                    <Trash2 size={12} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
            {containers.length === 0 && !loading && (
              <div className="flex items-center justify-center h-32 text-xs text-devforge-text-muted">No containers</div>
            )}
          </div>
        )}

        {activeTab === 'images' && (
          <div>
            {images.map((img: any, i: number) => (
              <div key={i} className="flex items-center gap-3 px-4 py-2 text-xs border-b border-devforge-border/50 hover:bg-devforge-hover/30">
                <Image size={14} className="text-devforge-text-muted flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-devforge-text font-mono truncate">{img.repository}:{img.tag}</div>
                  <div className="text-devforge-text-muted">{img.size}</div>
                </div>
                <div className="text-devforge-text-muted">{img.created}</div>
              </div>
            ))}
            {images.length === 0 && !loading && (
              <div className="flex items-center justify-center h-32 text-xs text-devforge-text-muted">No images</div>
            )}
          </div>
        )}

        {activeTab === 'volumes' && (
          <div>
            {volumes.map((v: any, i: number) => (
              <div key={i} className="flex items-center gap-3 px-4 py-2 text-xs border-b border-devforge-border/50 hover:bg-devforge-hover/30">
                <HardDrive size={14} className="text-devforge-text-muted flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-devforge-text font-medium truncate">{v.name}</div>
                  <div className="text-devforge-text-muted font-mono text-[10px] truncate">{v.mountpoint}</div>
                </div>
                <div className="text-devforge-text-muted">{v.driver}</div>
              </div>
            ))}
            {volumes.length === 0 && !loading && (
              <div className="flex items-center justify-center h-32 text-xs text-devforge-text-muted">No volumes</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
