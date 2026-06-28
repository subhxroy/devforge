import { readFileSync, readdirSync, existsSync } from 'fs'
import { join, relative } from 'path'
import { execSync } from 'child_process'

export async function compareFiles(leftPath: string, rightPath: string, ignoreWhitespace?: boolean): Promise<string> {
  if (!existsSync(leftPath)) throw new Error(`File not found: ${leftPath}`)
  if (!existsSync(rightPath)) throw new Error(`File not found: ${rightPath}`)

  const leftContent = readFileSync(leftPath, 'utf-8')
  const rightContent = readFileSync(rightPath, 'utf-8')

  if (leftContent === rightContent) return ''

  const tempDir = join(process.env['TEMP'] || '/tmp', 'devforge-diff')
  const { writeFileSync, mkdirSync } = require('fs') as any
  mkdirSync(tempDir, { recursive: true })
  const tmpLeft = join(tempDir, `left_${Date.now()}_${Math.random().toString(36).slice(2)}`)
  const tmpRight = join(tempDir, `right_${Date.now()}_${Math.random().toString(36).slice(2)}`)
  writeFileSync(tmpLeft, leftContent)
  writeFileSync(tmpRight, rightContent)

  const wsFlag = ignoreWhitespace ? '-w' : ''
  try {
    return execSync(`git diff --no-color ${wsFlag} "${tmpLeft}" "${tmpRight}"`, { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }).trim()
  } catch {
    return execSync(`diff ${wsFlag} "${tmpLeft}" "${tmpRight}"`, { encoding: 'utf-8' }).trim()
  }
}

export async function compareDirs(leftPath: string, rightPath: string): Promise<Record<string, unknown>> {
  const results: Record<string, unknown>[] = []

  function scan(dir: string, baseDir: string): Set<string> {
    const files = new Set<string>()
    if (!existsSync(dir)) return files
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      const relPath = relative(baseDir, fullPath)
      if (entry.isDirectory()) {
        const subFiles = scan(fullPath, baseDir)
        subFiles.forEach((f) => files.add(f))
      } else {
        files.add(relPath)
      }
    }
    return files
  }

  const leftFiles = scan(leftPath, leftPath)
  const rightFiles = scan(rightPath, rightPath)
  const allFiles = new Set([...leftFiles, ...rightFiles])

  for (const file of allFiles) {
    const leftFile = join(leftPath, file)
    const rightFile = join(rightPath, file)
    const leftExists = existsSync(leftFile)
    const rightExists = existsSync(rightFile)

    let status: string
    if (!leftExists && rightExists) status = 'added'
    else if (leftExists && !rightExists) status = 'removed'
    else if (leftExists && rightExists) {
      const leftContent = readFileSync(leftFile, 'utf-8')
      const rightContent = readFileSync(rightFile, 'utf-8')
      status = leftContent === rightContent ? 'identical' : 'modified'
    } else continue

    results.push({ file, status, leftPath: leftExists ? leftFile : null, rightPath: rightExists ? rightFile : null })
  }

  return { entries: results, leftPath, rightPath }
}
