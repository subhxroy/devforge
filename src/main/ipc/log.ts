import { createReadStream, statSync, existsSync, watch, FSWatcher } from 'fs'
import { createInterface } from 'readline'
import type { LogEntry, LogOpenResult } from '../../../shared/types'

const LOG_LEVEL_PATTERNS = [
  { level: 'ERROR' as const, patterns: [/ERROR/i, /\[E\]/, /"level":\s*"error"/i, /"severity":\s*"error"/i] },
  { level: 'WARN' as const, patterns: [/WARN/i, /\[W\]/, /"level":\s*"warn"/i, /"severity":\s*"warn"/i] },
  { level: 'INFO' as const, patterns: [/INFO/i, /\[I\]/, /"level":\s*"info"/i, /"severity":\s*"info"/i] },
  { level: 'DEBUG' as const, patterns: [/DEBUG/i, /\[D\]/, /"level":\s*"debug"/i, /"severity":\s*"debug"/i, /TRACE/i] }
]

function detectLevel(message: string): LogEntry['level'] {
  for (const { level, patterns } of LOG_LEVEL_PATTERNS) {
    if (patterns.some((p) => p.test(message))) return level
  }
  return 'UNKNOWN'
}

function parseTimestamp(line: string): string | undefined {
  const tsMatch = line.match(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}/)
  return tsMatch?.[0]
}

export async function openLogFile(filePath: string): Promise<LogOpenResult> {
  if (!existsSync(filePath)) throw new Error(`File not found: ${filePath}`)
  const stat = statSync(filePath)
  const entries: LogEntry[] = []
  let totalLines = 0

  const rl = createInterface({ input: createReadStream(filePath, { encoding: 'utf-8' }), crlfDelay: Infinity })
  for await (const line of rl) {
    totalLines++
    if (entries.length < 1000) {
      entries.push({
        lineNumber: totalLines,
        timestamp: parseTimestamp(line),
        level: detectLevel(line),
        message: line
      })
    }
  }

  return {
    filePath,
    size: stat.size,
    totalLines,
    entries,
    format: 'auto-detected'
  }
}

export async function getLogLines(filePath: string, offset: number, limit: number): Promise<LogEntry[]> {
  const entries: LogEntry[] = []
  let lineNum = 0
  const rl = createInterface({ input: createReadStream(filePath, { encoding: 'utf-8' }), crlfDelay: Infinity })
  for await (const line of rl) {
    lineNum++
    if (lineNum >= offset && entries.length < limit) {
      entries.push({
        lineNumber: lineNum,
        timestamp: parseTimestamp(line),
        level: detectLevel(line),
        message: line
      })
    }
    if (entries.length >= limit) break
  }
  return entries
}

export async function searchLog(filePath: string, query: string, isRegex?: boolean, caseSensitive?: boolean): Promise<{ matches: number[]; total: number }> {
  const matches: number[] = []
  let lineNum = 0
  const flags = caseSensitive ? 'g' : 'gi'
  const pattern = isRegex ? new RegExp(query, flags) : new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags)
  const rl = createInterface({ input: createReadStream(filePath, { encoding: 'utf-8' }), crlfDelay: Infinity })
  for await (const line of rl) {
    lineNum++
    if (pattern.test(line)) matches.push(lineNum)
  }
  return { matches, total: matches.length }
}

const watchers = new Map<string, FSWatcher>()

export function startWatching(filePath: string, cb: (entry: LogEntry) => void): void {
  if (watchers.has(filePath)) return
  let lineNum = 0
  const watcher = watch(filePath, (eventType) => {
    if (eventType === 'change') {
      const rl = createInterface({ input: createReadStream(filePath, { encoding: 'utf-8', start: 0 }), crlfDelay: Infinity })
      ;(async () => {
        let currentLine = 0
        for await (const line of rl) {
          currentLine++
          if (currentLine > lineNum) {
            cb({
              lineNumber: currentLine,
              timestamp: parseTimestamp(line),
              level: detectLevel(line),
              message: line
            })
          }
        }
        lineNum = currentLine
      })()
    }
  })
  watchers.set(filePath, watcher)
}

export function stopWatching(filePath: string): void {
  const watcher = watchers.get(filePath)
  if (watcher) {
    watcher.close()
    watchers.delete(filePath)
  }
}
