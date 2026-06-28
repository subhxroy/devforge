import { execSync } from 'child_process'
import type { DockerContainer } from '../../../shared/types'

function docker(args: string[]): string {
  try {
    return execSync(`docker ${args.join(' ')}`, { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }).trim()
  } catch (e) {
    throw new Error(`Docker command failed: ${(e as Error).message}`)
  }
}

export async function getContainers(): Promise<DockerContainer[]> {
  const output = docker(['ps', '-a', '--format', '{{.ID}}\t{{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'])
  if (!output) return []
  return output.split('\n').filter(Boolean).map((line) => {
    const [id, name, image, status, ports] = line.split('\t')
    const running = status?.toLowerCase().startsWith('up') ?? false
    return {
      id: id || '',
      name: name || '',
      image: image || '',
      status: running ? 'running' : 'stopped',
      state: status || '',
      ports: ports || '',
      created: '',
      cpu: 0,
      memory: 0
    }
  })
}

export async function containerAction(id: string, action: string): Promise<boolean> {
  docker([action, id])
  return true
}

export async function getImages(): Promise<Record<string, unknown>[]> {
  const output = docker(['images', '--format', '{{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.CreatedSince}}'])
  if (!output) return []
  return output.split('\n').filter(Boolean).map((line) => {
    const [repository, tag, size, created] = line.split('\t')
    return { repository, tag, size, created }
  })
}

export async function getVolumes(): Promise<Record<string, unknown>[]> {
  const output = docker(['volume', 'ls', '--format', '{{.Name}}\t{{.Driver}}\t{{.Mountpoint}}'])
  if (!output) return []
  return output.split('\n').filter(Boolean).map((line) => {
    const [name, driver, mountpoint] = line.split('\t')
    return { name, driver, mountpoint }
  })
}
