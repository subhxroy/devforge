import type { SshConnectInput } from '../../../shared/types'

// SSH is only available when the `ssh2` package is installed
let ssh2: any = null
try {
  ssh2 = require('ssh2')
} catch {
  // ssh2 not installed
}

const sessions = new Map<string, any>()

export async function sshConnect(input: SshConnectInput): Promise<{ sessionId: string }> {
  if (!ssh2) throw new Error('ssh2 package is not installed. Run: npm install ssh2')

  return new Promise((resolve, reject) => {
    const conn = new ssh2.Client()
    const id = `ssh_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

    const config: Record<string, unknown> = {
      host: input.host,
      port: input.port,
      username: input.username
    }

    if (input.authMethod === 'password') {
      config.password = input.password
    } else {
      config.privateKey = require('fs').readFileSync(input.keyPath, 'utf-8')
      if (input.passphrase) config.passphrase = input.passphrase
    }

    conn.on('ready', () => {
      sessions.set(id, conn)
      resolve({ sessionId: id })
    })

    conn.on('error', reject)
    conn.connect(config)
  })
}

export async function sshDisconnect(sessionId: string): Promise<boolean> {
  const conn = sessions.get(sessionId)
  if (conn) {
    conn.end()
    sessions.delete(sessionId)
    return true
  }
  return false
}

export async function sshExecute(sessionId: string, command: string): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const conn = sessions.get(sessionId)
  if (!conn) throw new Error('SSH session not found')

  return new Promise((resolve, reject) => {
    conn.exec(command, (err: Error, stream: any) => {
      if (err) return reject(err)
      let stdout = ''
      let stderr = ''
      stream.on('data', (data: Buffer) => { stdout += data.toString() })
      stream.stderr.on('data', (data: Buffer) => { stderr += data.toString() })
      stream.on('close', (code: number) => resolve({ stdout, stderr, exitCode: code }))
    })
  })
}
