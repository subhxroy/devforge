import { request as httpRequest } from 'http'
import { request as httpsRequest } from 'https'
import { URL } from 'url'
import type { ApiRequestInput, ApiResponse } from '../../../shared/types'

export async function sendApiRequest(input: ApiRequestInput): Promise<ApiResponse> {
  return new Promise((resolve, reject) => {
    const url = new URL(input.url)
    const isHttps = url.protocol === 'https:'
    const lib = isHttps ? httpsRequest : httpRequest

    const headers: Record<string, string> = { ...input.headers }

    if (input.auth.type === 'bearer' && input.auth.token) {
      headers['Authorization'] = `Bearer ${input.auth.token}`
    } else if (input.auth.type === 'basic' && input.auth.username) {
      const encoded = Buffer.from(`${input.auth.username}:${input.auth.password || ''}`).toString('base64')
      headers['Authorization'] = `Basic ${encoded}`
    } else if (input.auth.type === 'api-key' && input.auth.keyName) {
      headers[input.auth.keyName] = input.auth.keyValue || ''
    }

    let bodyStr: string | undefined
    if (input.body && input.bodyType !== 'none') {
      bodyStr = input.body
      if (input.bodyType === 'json' && !headers['content-type']) {
        headers['content-type'] = 'application/json'
      }
    }

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: input.method,
      headers,
      timeout: input.timeout
    }

    const startTime = Date.now()
    const req = lib(options, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf-8')
        const totalTime = Date.now() - startTime
        resolve({
          status: res.statusCode || 0,
          statusText: res.statusMessage || '',
          headers: res.headers as Record<string, string>,
          body,
          timings: { total: totalTime },
          size: Buffer.byteLength(body)
        })
      })
    })

    req.on('error', reject)
    req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')) })

    if (bodyStr) req.write(bodyStr)
    req.end()
  })
}
