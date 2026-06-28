export function isError(result: unknown): result is { error: { message: string } } {
  return (
    typeof result === 'object' &&
    result !== null &&
    'error' in result
  )
}

export function extractData<T>(result: unknown): T {
  if (typeof result === 'object' && result !== null && 'result' in result) {
    const r = result as { result: { data: T } }
    return r.result.data
  }
  throw new Error('Unexpected response format')
}
