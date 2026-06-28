import { execSync } from 'child_process'
import { existsSync } from 'fs'
import type {
  GitCommit, GitBranch, GitStatus, GitStash,
  GitLogInput, GitDiffInput
} from '../../../shared/types'

function runGit(repoPath: string, args: string[]): string {
  return execSync(`git ${args.join(' ')}`, {
    cwd: repoPath,
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024
  }).trim()
}

function parseLogLine(line: string): GitCommit {
  const [hash, authorName, authorEmail, timestamp, ...msgParts] = line.split('\t')
  return {
    hash,
    authorName,
    authorEmail,
    message: msgParts.join('\t'),
    timestamp: parseInt(timestamp, 10) * 1000,
    parents: [],
    refs: []
  }
}

export async function openRepo(repoPath?: string): Promise<{ repoPath: string; metadata: Record<string, unknown> }> {
  if (!repoPath) {
    throw new Error('No repo path provided')
  }
  if (!existsSync(repoPath)) {
    throw new Error(`Path does not exist: ${repoPath}`)
  }
  const metadata = {
    isGitRepo: existsSync(`${repoPath}/.git`),
    path: repoPath
  }
  return { repoPath, metadata }
}

export async function getLog(input: GitLogInput): Promise<GitCommit[]> {
  const { repoPath, limit = 100, branch } = input
  const branchArg = branch ? [branch] : ['--all']
  const format = '--format=%H\t%an\t%ae\t%at\t%s'
  const args = ['log', ...branchArg, `--max-count=${limit}`, format]
  const output = runGit(repoPath, args)
  if (!output) return []
  return output.split('\n').filter(Boolean).map(parseLogLine)
}

export async function getBranches(repoPath: string): Promise<GitBranch[]> {
  const output = runGit(repoPath, ['branch', '-a'])
  if (!output) return []
  return output.split('\n').filter(Boolean).map((line) => ({
    name: line.replace('* ', '').trim(),
    isRemote: line.includes('remotes/'),
    isCurrent: line.startsWith('*'),
    commitHash: ''
  }))
}

export async function getDiff(input: GitDiffInput): Promise<string> {
  const { repoPath, commitHash, filePath } = input
  const args = ['diff']
  if (commitHash) {
    args.push(`${commitHash}^..${commitHash}`)
  }
  if (filePath) {
    args.push('--', filePath)
  }
  return runGit(repoPath, args)
}

export async function getStashes(repoPath: string): Promise<GitStash[]> {
  const output = runGit(repoPath, ['stash', 'list'])
  if (!output) return []
  return output.split('\n').filter(Boolean).map((line) => {
    const match = line.match(/^stash@{(\d+)}:\s+(.+)$/)
    if (!match) return { index: 0, message: line, hash: '' }
    return { index: parseInt(match[1]), message: match[2], hash: '' }
  })
}

export async function getStatus(repoPath: string): Promise<GitStatus> {
  const staged = runGit(repoPath, ['diff', '--cached', '--name-only']).split('\n').filter(Boolean)
  const unstaged = runGit(repoPath, ['diff', '--name-only']).split('\n').filter(Boolean)
  const untracked = runGit(repoPath, ['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean)
  return { staged, unstaged, untracked, conflicts: [] }
}
