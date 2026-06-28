import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  width?: string
}

export default function Drawer({
  open,
  onClose,
  title,
  children,
  width = '400px'
}: DrawerProps): JSX.Element {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/40 z-[80]"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ stiffness: 260, damping: 28, type: 'spring' }}
            className="fixed right-0 top-0 bottom-0 z-[80] bg-devforge-surface
                       border-l border-devforge-border flex flex-col"
            style={{ width }}
          >
            {title && (
              <div className="flex items-center justify-between px-5 py-4 border-b border-devforge-border">
                <div className="text-sm font-medium text-devforge-text">{title}</div>
                <button
                  onClick={onClose}
                  className="w-6 h-6 flex items-center justify-center rounded-md
                            text-devforge-text-secondary hover:text-devforge-text
                            hover:bg-devforge-elevated transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
