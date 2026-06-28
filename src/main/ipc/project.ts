import { readdirSync, statSync, readFileSync, existsSync } from 'fs'
import { join, extname, relative } from 'path'
import { execSync } from 'child_process'
import type { ProjectStats, Dependency, TodoComment } from '../../../shared/types'

const LANGUAGE_MAP: Record<string, string> = {
  '.ts': 'TypeScript', '.tsx': 'TypeScript', '.js': 'JavaScript', '.jsx': 'JavaScript',
  '.json': 'JSON', '.css': 'CSS', '.scss': 'SCSS', '.html': 'HTML', '.xml': 'XML',
  '.yaml': 'YAML', '.yml': 'YAML', '.md': 'Markdown', '.py': 'Python', '.rs': 'Rust',
  '.go': 'Go', '.java': 'Java', '.rb': 'Ruby', '.php': 'PHP', '.c': 'C', '.cpp': 'C++',
  '.h': 'C/C++ Header', '.swift': 'Swift', '.kt': 'Kotlin', '.sql': 'SQL',
  '.sh': 'Shell', '.bat': 'Batch', '.ps1': 'PowerShell', '.env': 'Env',
  '.toml': 'TOML', '.cfg': 'Config', '.ini': 'Config', '.vue': 'Vue',
  '.svelte': 'Svelte', '.graphql': 'GraphQL', '.svg': 'SVG',
  '.lock': 'Lockfile', '.gradle': 'Gradle'
}

function walkDir(dir: string, basePath: string): { files: string[]; totalSize: number } {
  let files: string[] = []
  let totalSize = 0


  try {
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name.startsWith('.')) continue
      if (entry.isDirectory()) {
        const sub = walkDir(fullPath, basePath)
        files.push(...sub.files)
        totalSize += sub.totalSize
      } else if (entry.isFile()) {
        try {
          const stat = statSync(fullPath)
          files.push(fullPath)
          totalSize += stat.size
        } catch { /* skip */ }
      }
    }
  } catch { /* skip */ }
  return { files, totalSize }
}

export async function openProject(projectPath?: string): Promise<{ projectPath: string; metadata: Record<string, unknown> }> {
  if (!projectPath) throw new Error('No project path provided')
  if (!existsSync(projectPath)) throw new Error(`Path does not exist: ${projectPath}`)
  return { projectPath, metadata: { path: projectPath } }
}

export async function getStats(projectPath: string): Promise<ProjectStats> {
  const { files, totalSize } = walkDir(projectPath, projectPath)
  let totalLines = 0
  const langMap: Record<string, { files: number; lines: number }> = {}
  const largestFiles: { path: string; size: number; lines: number }[] = []

  for (const file of files) {
    const ext = extname(file)
    const lang = LANGUAGE_MAP[ext] || 'Other'
    if (!langMap[lang]) langMap[lang] = { files: 0, lines: 0 }
    langMap[lang].files++

    try {
      const content = readFileSync(file, 'utf-8')
      const lineCount = content.split('\n').length
      totalLines += lineCount
      langMap[lang].lines += lineCount

      const stat = statSync(file)
      largestFiles.push({
        path: relative(projectPath, file),
        size: stat.size,
        lines: lineCount
      })
    } catch { /* skip binary files */ }
  }

  largestFiles.sort((a, b) => b.size - a.size)

  const languages: Record<string, { files: number; lines: number; percentage: number }> = {}
  for (const [lang, data] of Object.entries(langMap)) {
    languages[lang] = {
      files: data.files,
      lines: data.lines,
      percentage: Math.round((data.lines / Math.max(totalLines, 1)) * 100)
    }
  }

  let lastCommit: string | undefined
  try {
    lastCommit = execSync('git log -1 --format=%ci', { cwd: projectPath, encoding: 'utf-8' }).trim()
  } catch { /* not a git repo */ }

  return { totalFiles: files.length, totalLines, totalSize, languages, largestFiles: largestFiles.slice(0, 20), lastCommit }
}

export async function getDependencies(projectPath: string): Promise<Dependency[]> {
  const deps: Dependency[] = []
  const pkgPath = join(projectPath, 'package.json')

  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
      const addDeps = (obj: Record<string, string>, type: 'prod' | 'dev' | 'peer') => {
        for (const [name, version] of Object.entries(obj)) {
          deps.push({
            name,
            version: String(version),
            type,
            registryUrl: `https://www.npmjs.com/package/${name}`
          })
        }
      }
      if (pkg.dependencies) addDeps(pkg.dependencies, 'prod')
      if (pkg.devDependencies) addDeps(pkg.devDependencies, 'dev')
      if (pkg.peerDependencies) addDeps(pkg.peerDependencies, 'peer')
    } catch { /* skip */ }
  }
  return deps
}

const TODO_PATTERN = /\/\/\s*(TODO|FIXME|HACK|NOTE|XXX)\b(.*)$|#\s*(TODO|FIXME|HACK|NOTE|XXX)\b(.*)$|\/\*\s*(TODO|FIXME|HACK|NOTE|XXX)\b([\s\S]*?)\*\//gm

export async function getTodos(projectPath: string): Promise<TodoComment[]> {
  const todos: TodoComment[] = []
  const { files } = walkDir(projectPath, projectPath)

  for (const file of files) {
    const ext = extname(file)
    if (!LANGUAGE_MAP[ext] || ext === '.svg' || ext === '.lock') continue
    try {
      const content = readFileSync(file, 'utf-8')
      const lines = content.split('\n')
      for (let i = 0; i < lines.length; i++) {
        const match = lines[i].match(TODO_PATTERN)
        if (match) {
          const typeMatch = lines[i].match(/TODO|FIXME|HACK|NOTE|XXX/)
          if (typeMatch) {
            todos.push({
              file: relative(projectPath, file),
              line: i + 1,
              type: typeMatch[0] as TodoComment['type'],
              text: lines[i].trim()
            })
          }
        }
      }
    } catch { /* skip */ }
  }

  return todos
}
