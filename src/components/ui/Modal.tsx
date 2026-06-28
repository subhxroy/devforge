import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  width?: string
}

export default function Modal({
  open,
  onClose,
  title,
  children,
  width = '480px'
}: ModalProps): JSX.Element {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-[90] flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ stiffness: 400, damping: 30, type: 'spring' }}
            className="relative bg-devforge-elevated border border-devforge-border rounded-lg shadow-2xl"
            style={{ width }}
          >
            {title && (
              <div className="flex items-center justify-between px-5 py-4 border-b border-devforge-border">
                <div className="text-sm font-medium text-devforge-text">{title}</div>
                <button
                  onClick={onClose}
                  className="w-6 h-6 flex items-center justify-center rounded-md
                            text-devforge-text-secondary hover:text-devforge-text
                            hover:bg-devforge-surface transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
