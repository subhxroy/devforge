import { readFileSync, writeFileSync, existsSync } from 'fs'
import { randomBytes, randomUUID } from 'crypto'
import type { EnvEntry } from '../../../shared/types'

export async function readEnvFile(filePath: string): Promise<EnvEntry[]> {
  if (!existsSync(filePath)) throw new Error(`File not found: ${filePath}`)
  const content = readFileSync(filePath, 'utf-8')
  const entries: EnvEntry[] = []

  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('#')) {
      entries.push({ key: '', value: '', comment: trimmed, enabled: true })
    } else if (trimmed.includes('=')) {
      const eqIndex = trimmed.indexOf('=')
      const key = trimmed.substring(0, eqIndex).trim()
      let value = trimmed.substring(eqIndex + 1).trim()
      // Remove surrounding quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1)
      }
      const disabled = key.startsWith('#')
      entries.push({
        key: disabled ? key.substring(1).trim() : key,
        value,
        enabled: !disabled
      })
    } else if (trimmed) {
      entries.push({ key: '', value: '', comment: trimmed, enabled: true })
    }
  }

  return entries
}

export async function writeEnvFile(filePath: string, entries: EnvEntry[]): Promise<boolean> {
  const lines = entries.map((entry) => {
    if (entry.comment) return entry.comment
    if (!entry.key) return ''
    const prefix = entry.enabled ? '' : '#'
    const val = entry.value.includes(' ') ? `"${entry.value}"` : entry.value
    return `${prefix}${entry.key}=${val}`
  })
  writeFileSync(filePath, lines.join('\n') + '\n', 'utf-8')
  return true
}

export async function generateValue(type: string, length?: number): Promise<string> {
  switch (type) {
    case 'uuid':
      return randomUUID()
    case 'random-hex':
      return randomBytes(length || 16).toString('hex')
    case 'base64':
      return randomBytes(length || 32).toString('base64')
    case 'jwt-secret':
      return randomBytes(32).toString('hex')
    default:
      throw new Error(`Unknown type: ${type}`)
  }
}
