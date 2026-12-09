import { isAbortError } from '@/lib/errors'

export type ApiErrorReason = 'network' | 'http' | 'invalid-response'

export class ApiError extends Error {
  readonly reason: ApiErrorReason

  constructor(reason: ApiErrorReason) {
    super(`API request failed: ${reason}`)
    this.name = 'ApiError'
    this.reason = reason
  }
}

export async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response

  try {
    response = await fetch(url, { signal })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError('network')
  }

  if (!response.ok) throw new ApiError('http')

  try {
    return await response.json()
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError('invalid-response')
  }
}
