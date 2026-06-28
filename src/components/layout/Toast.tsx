import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import { useAppStore } from '../../store/app'

const ICONS = {
  error: <AlertCircle size={14} className="text-red-400" />,
  warning: <AlertTriangle size={14} className="text-yellow-400" />,
  success: <CheckCircle2 size={14} className="text-green-400" />,
  info: <Info size={14} className="text-blue-400" />
}

export default function Toast(): JSX.Element {
  const notifications = useAppStore((s) => s.notifications)
  const removeNotification = useAppStore((s) => s.removeNotification)

  useEffect(() => {
    if (notifications.length === 0) return
    const timers = notifications.map((n) =>
      setTimeout(() => removeNotification(n.id), 4000)
    )
    return () => timers.forEach(clearTimeout)
  }, [notifications, removeNotification])

  return (
    <div className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 24, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.95 }}
            transition={{ stiffness: 400, damping: 28, type: 'spring' }}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg
                       bg-devforge-elevated border border-devforge-border
                       shadow-lg min-w-[280px] max-w-[400px]"
          >
            {ICONS[n.type]}
            <span className="text-xs text-devforge-text flex-1">{n.message}</span>
            <button onClick={() => removeNotification(n.id)} className="btn-ghost p-0.5">
              <X size={12} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
