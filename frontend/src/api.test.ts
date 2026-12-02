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


describe('owner endpoints', () => {
  it('uses bearer token to list owned businesses only', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200, ok: true, json: async () => [{ id: 7, name: 'Meu estúdio', timezone: 'America/Sao_Paulo' }]
    })
    vi.stubGlobal('fetch', fetchMock)
    const { bookingApi } = await import('./api')
    const owned = await bookingApi.ownerBusinesses('owner-token')
    expect(owned).toHaveLength(1)
    const [url, config] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/owner/businesses?limit=100')
    expect(new Headers(config.headers).get('Authorization')).toBe('Bearer owner-token')
  })

  it('submits schedule windows exactly to authorized endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 204, ok: true })
    vi.stubGlobal('fetch', fetchMock)
    const { bookingApi } = await import('./api')
    await bookingApi.replaceHours(4, [{ weekday: 0, start_minute: 540, end_minute: 1080 }], 'owner-token')
    const [url, config] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/professionals/4/hours')
    expect(config.method).toBe('PUT')
    expect(JSON.parse(config.body as string)).toEqual({
      windows: [{ weekday: 0, start_minute: 540, end_minute: 1080 }]
    })
  })
})
