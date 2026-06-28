import { motion } from 'framer-motion'

interface Tab {
  id: string
  label: string
}

interface TabsProps {
  tabs: Tab[]
  activeTab: string
  onChange: (id: string) => void
  className?: string
}

export default function Tabs({
  tabs,
  activeTab,
  onChange,
  className = ''
}: TabsProps): JSX.Element {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`relative px-3 py-1.5 text-sm rounded-md transition-colors duration-75 cursor-pointer
                      ${activeTab === tab.id
                        ? 'text-devforge-text'
                        : 'text-devforge-text-muted hover:text-devforge-text-secondary'
                      }`}
        >
          {activeTab === tab.id && (
            <motion.div
              layoutId="tabIndicator"
              className="absolute inset-0 bg-devforge-surface rounded-md"
              transition={{ stiffness: 400, damping: 30, type: 'spring' }}
            />
          )}
          <span className="relative z-10">{tab.label}</span>
        </button>
      ))}
    </div>
  )
}
