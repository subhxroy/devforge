import { totalmem, freemem, cpus } from 'os'
import type { SystemStats } from '../../../shared/types'

let prevNetRx = 0
let prevNetTx = 0
let prevTime = Date.now()

function getNetStats(): { rx: number; tx: number } {
  try {
    const os = require('os')
    const interfaces = os.networkInterfaces()
    let rx = 0
    let tx = 0
    for (const [, addrs] of Object.entries(interfaces)) {
      if (addrs) {
        for (const addr of addrs as any[]) {
          if (addr?.rx_bytes) rx += addr.rx_bytes
          if (addr?.tx_bytes) tx += addr.tx_bytes
        }
      }
    }
    return { rx, tx }
  } catch {
    return { rx: 0, tx: 0 }
  }
}

export async function getSystemStats(): Promise<SystemStats> {
  const cpusInfo = cpus()
  const coreLoads = cpusInfo.map((cpu) => {
    const total = Object.values(cpu.times).reduce((a, b) => a + b, 0)
    const idle = cpu.times.idle
    return Math.round((1 - idle / total) * 100)
  })

  const overall = Math.round(coreLoads.reduce((a, b) => a + b, 0) / coreLoads.length)

  const netStats = getNetStats()
  const now = Date.now()
  const elapsed = (now - prevTime) / 1000
  const upload = prevNetTx > 0 ? Math.round((netStats.tx - prevNetTx) / elapsed) : 0
  const download = prevNetRx > 0 ? Math.round((netStats.rx - prevNetRx) / elapsed) : 0
  prevNetRx = netStats.rx
  prevNetTx = netStats.tx
  prevTime = now

  return {
    cpu: { overall, cores: coreLoads },
    memory: {
      used: totalmem() - freemem(),
      total: totalmem(),
      swapUsed: 0,
      swapTotal: 0
    },
    network: { upload, download },
    timestamp: now
  }
}
