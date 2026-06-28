import { Search } from 'lucide-react'
import { useAppStore } from '../../store/app'
import { MODULE_LABELS } from '../../../shared/types'
import type { ModuleName } from '../../../shared/types'

export default function TitleBar(): JSX.Element {
  const activeModule = useAppStore((s) => s.activeModule)
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen)

  const platform = typeof window !== 'undefined' ? window.devforge?.platform : 'win32'
  const isMac = platform === 'darwin'

  return (
    <div className="h-10 flex items-center bg-devforge-bg border-b border-devforge-border select-none relative z-50">
      {/* Traffic Lights */}
      <div
        className="flex items-center gap-[8px] px-3"
        style={{ marginLeft: isMac ? '12px' : '0px' }}
      >
        <WindowButton color="var(--color-traffic-red)" onClick="close" />
        <WindowButton color="var(--color-traffic-yellow)" onClick="minimize" />
        <WindowButton color="var(--color-traffic-green)" onClick="maximize" />
      </div>

      {/* Drag region */}
      <div className="flex-1 h-full flex items-center justify-center app-drag-region">
        <span className="text-sm font-medium text-devforge-text-muted">
          {MODULE_LABELS[activeModule as ModuleName] || activeModule}
        </span>
      </div>

      {/* Command palette trigger */}
      <div className="flex items-center px-3">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="w-7 h-7 flex items-center justify-center rounded-md
                     text-devforge-text-secondary hover:text-devforge-text
                     hover:bg-devforge-surface transition-colors duration-75"
        >
          <Search size={14} />
        </button>
      </div>
    </div>
  )
}

function WindowButton({ color, onClick }: { color: string; onClick: string }): JSX.Element {
  return (
    <button
      onClick={() => {
        const api = (window as any).devforge?.window
        if (api?.[onClick]) api[onClick]()
      }}
      className="w-5 h-5 rounded-full transition-all duration-75
                 hover:brightness-125 cursor-pointer"
      style={{ backgroundColor: color }}
    />
  )
}
