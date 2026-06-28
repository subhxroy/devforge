import { motion } from 'framer-motion'
import {
  GitBranch, FolderSearch, Database, Globe, FileDiff,
  FileText, Container, Terminal, Code2, FileJson,
  Activity, Variable, Settings, History, X
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAppStore } from '../../store/app'
import { MODULE_SECTIONS, MODULE_LABELS } from '../../../shared/types'
import type { ModuleName } from '../../../shared/types'

const SECTION_ICONS: Record<string, LucideIcon> = {
  'git': GitBranch,
  'project': FolderSearch,
  'profiler': Activity,
  'database': Database,
  'formatter': FileJson,
  'log-analyzer': FileText,
  'api-client': Globe,
  'ssh': Terminal,
  'docker': Container,
  'env-manager': Variable,
  'snippets': Code2,
  'file-diff': FileDiff
}

const RECENT_ICONS: Record<string, LucideIcon> = {
  repo: GitBranch,
  project: FolderSearch,
  db: Database,
  env: Variable,
  log: FileText
}

export default function Sidebar(): JSX.Element {
  const activeModule = useAppStore((s) => s.activeModule)
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed)
  const recents = useAppStore((s) => s.recents)
  const setActiveModule = useAppStore((s) => s.setActiveModule)
  const removeRecent = useAppStore((s) => s.removeRecent)

  if (sidebarCollapsed) {
    return (
      <div className="w-[48px] bg-devforge-sidebar-bg border-r border-devforge-border-subtle flex flex-col items-center py-2 flex-shrink-0">
        {Object.values(SECTION_ICONS).map((Icon, i) => (
          <button key={i} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-devforge-hover text-devforge-text-muted hover:text-devforge-text transition-colors">
            <Icon size={16} />
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={() => setActiveModule('settings' as ModuleName)} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-devforge-hover text-devforge-text-muted">
          <Settings size={16} />
        </button>
      </div>
    )
  }

  return (
    <div className="w-[220px] bg-devforge-sidebar-bg border-r border-devforge-border-subtle
                    flex flex-col h-full flex-shrink-0">
      <div className="h-[52px] flex items-center px-4 border-b border-devforge-border-subtle">
        <span className="text-base font-bold text-devforge-text tracking-tight select-none">
          DF
        </span>
      </div>

      <div className="flex-1 overflow-y-auto py-2 space-y-1">
        {Object.entries(MODULE_SECTIONS).map(([section, modules]) => (
          <div key={section}>
            <div className="section-label">{section}</div>
            {modules.map((mod) => {
              const IconComponent = SECTION_ICONS[mod]
              const isActive = activeModule === mod

              return (
                <div
                  key={mod}
                  onClick={() => setActiveModule(mod)}
                  className="nav-item relative"
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute left-0 top-1 bottom-1 w-[2px] bg-devforge-accent rounded-r-full"
                      transition={{ stiffness: 400, damping: 30, type: 'spring' }}
                    />
                  )}
                  {IconComponent && <IconComponent size={16} />}
                  <span>{MODULE_LABELS[mod]}</span>
                </div>
              )
            })}
          </div>
        ))}

        {recents.length > 0 && (
          <div>
            <div className="section-label flex items-center gap-1">
              <History size={10} /> RECENTS
            </div>
            {recents.slice(0, 5).map((r) => {
              const Icon = RECENT_ICONS[r.type] || History
              return (
                <div
                  key={r.path}
                  className="nav-item group"
                  title={r.path}
                >
                  <Icon size={14} />
                  <span className="flex-1 truncate text-xs">{r.label}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeRecent(r.path) }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-devforge-hover rounded transition-all"
                  >
                    <X size={10} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="border-t border-devforge-border-subtle mx-3" />

      <div
        onClick={() => setActiveModule('settings' as ModuleName)}
        className={`nav-item mx-2 my-2 ${activeModule === 'settings' ? 'active' : ''}`}
      >
        <Settings size={16} />
        <span>Settings</span>
      </div>
    </div>
  )
}
