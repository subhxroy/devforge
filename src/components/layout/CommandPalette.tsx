import { useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../../store/app'
import { MODULES, MODULE_LABELS } from '../../../shared/types'
import type { ModuleName } from '../../../shared/types'

export default function CommandPalette(): JSX.Element {
  const isOpen = useAppStore((s) => s.commandPaletteOpen)
  const setOpen = useAppStore((s) => s.setCommandPaletteOpen)
  const setActiveModule = useAppStore((s) => s.setActiveModule)

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      setOpen(!isOpen)
    }
    if (e.key === 'Escape') {
      setOpen(false)
    }
  }, [isOpen, setOpen])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ stiffness: 400, damping: 30, type: 'spring' }}
            className="relative w-[560px] max-h-[400px] bg-devforge-elevated
                       border border-devforge-border rounded-lg shadow-2xl
                       flex flex-col overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center px-4 h-11 border-b border-devforge-border">
              <input
                autoFocus
                placeholder="Search modules, files, commands..."
                className="flex-1 bg-transparent text-sm text-devforge-text
                          placeholder-devforge-text-muted outline-none"
              />
              <kbd className="text-2xs text-devforge-text-muted bg-devforge-surface px-1.5 py-0.5 rounded">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              <div className="text-2xs text-devforge-text-muted px-2 py-1 font-semibold uppercase tracking-wider">
                Modules
              </div>
              {MODULES.filter((m) => m !== 'settings').map((mod) => (
                <div
                  key={mod}
                  onClick={() => {
                    setActiveModule(mod as ModuleName)
                    setOpen(false)
                  }}
                  className="flex items-center gap-3 px-3 py-2 rounded-md
                            text-sm text-devforge-text-secondary
                            hover:bg-devforge-surface hover:text-devforge-text
                            cursor-pointer transition-colors duration-75"
                >
                  <span>{MODULE_LABELS[mod as ModuleName]}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
