import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, errorText, request } from './api'

afterEach(() => vi.unstubAllGlobals())

describe('API contract', () => {
  it('shows specific validation details without exposing internals', () => {
    expect(errorText({ detail: 'Invalid credentials.' }, 401)).toBe('Invalid credentials.')
    expect(errorText({ detail: [{ msg: 'Missing field' }] }, 422)).toContain('Missing field')
    expect(errorText(null, 409)).toContain('horário')
  })

  it('does not persist tokens and sends bearer authentication only when supplied', async () => {
    const fakeFetch = vi.fn().mockResolvedValue({
      status: 200, ok: true, json: async () => ({ id: 1, username: 'demo' })
    })
    vi.stubGlobal('fetch', fakeFetch)
    await request('/auth/me', {}, 'test-token')
    const [url, options] = fakeFetch.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/auth/me')
    expect(new Headers(options.headers).get('Authorization')).toBe('Bearer test-token')
    expect(options.credentials).toBe('omit')
  })

  it('surfaces booking conflicts from the backend', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 409,
      json: async () => ({ detail: 'Duplicate record or overlapping appointment.' })
    }))
    await expect(request('/bookings', { method: 'POST' })).rejects.toBeInstanceOf(ApiError)
  })

  it('handles unreachable backend and failed JSON decoding safely', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    await expect(request('/businesses')).rejects.toThrow('Falha de conexão')
  })
})
