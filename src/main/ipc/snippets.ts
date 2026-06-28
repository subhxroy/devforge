import { randomUUID } from 'crypto'
import type { Snippet } from '../../../shared/types'

// Store snippets in memory (persisted via electron-store in production)
let snippets: Snippet[] = [
  {
    id: '1',
    title: 'Git interactive rebase',
    description: 'Interactively rebase the last N commits',
    command: 'git rebase -i HEAD~{{n}}',
    language: 'bash',
    tags: ['git'],
    variables: [{ name: 'n', description: 'Number of commits', defaultValue: '5' }],
    createdAt: Date.now(),
    useCount: 12
  },
  {
    id: '2',
    title: 'Docker cleanup all',
    description: 'Remove all stopped containers, unused networks, images, and build cache',
    command: 'docker system prune -a --volumes',
    language: 'bash',
    tags: ['docker'],
    variables: [],
    createdAt: Date.now(),
    useCount: 8
  },
  {
    id: '3',
    title: 'PostgreSQL dump',
    description: 'Dump a PostgreSQL database',
    command: 'pg_dump -h {{host}} -p {{port}} -U {{user}} -d {{database}} > {{filename}}.sql',
    language: 'bash',
    tags: ['postgres'],
    variables: [
      { name: 'host', description: 'Database host', defaultValue: 'localhost' },
      { name: 'port', description: 'Database port', defaultValue: '5432' },
      { name: 'user', description: 'Username', defaultValue: 'postgres' },
      { name: 'database', description: 'Database name' },
      { name: 'filename', description: 'Output filename' }
    ],
    createdAt: Date.now(),
    useCount: 34
  }
]

export async function listSnippets(tag?: string, search?: string): Promise<Snippet[]> {
  let result = snippets
  if (tag && tag !== 'All') {
    result = result.filter((s) => s.tags.includes(tag.toLowerCase()))
  }
  if (search) {
    const q = search.toLowerCase()
    result = result.filter((s) =>
      s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.command.toLowerCase().includes(q)
    )
  }
  return result
}

export async function saveSnippet(snippet: Snippet): Promise<Snippet> {
  const index = snippets.findIndex((s) => s.id === snippet.id)
  if (index >= 0) {
    snippets[index] = { ...snippet, usedAt: Date.now(), useCount: (snippets[index].useCount || 0) + 1 }
    return snippets[index]
  }
  const newSnippet = { ...snippet, id: randomUUID(), createdAt: Date.now() }
  snippets.push(newSnippet)
  return newSnippet
}

export async function deleteSnippet(id: string): Promise<boolean> {
  const index = snippets.findIndex((s) => s.id === id)
  if (index >= 0) {
    snippets.splice(index, 1)
    return true
  }
  return false
}

export async function importExportSnippets(): Promise<Snippet[]> {
  return snippets
}
