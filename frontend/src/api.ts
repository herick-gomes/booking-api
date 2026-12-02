import type { Business, Professional, Service, Slot, Token, User, Booking, ScheduleWindow } from './types'

const base = (import.meta.env.VITE_BOOKING_API_URL || '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

export function errorText(payload: unknown, status: number): string {
  if (payload && typeof payload === 'object' && 'detail' in payload) {
    const detail = (payload as { detail: unknown }).detail
    if (typeof detail === 'string' && detail.trim()) return detail
    if (Array.isArray(detail)) {
      const messages = detail.flatMap((item) => (
        item && typeof item === 'object' && typeof item.msg === 'string' ? [item.msg] : []
      ))
      if (messages.length > 0) return messages.join('; ')
    }
  }
  if (status === 401) return 'Sessão inválida ou expirada. Entre novamente.'
  if (status === 409) return 'Este horário não está mais disponível. Escolha outro.'
  if (status === 429) return 'Muitas tentativas. Tente novamente mais tarde.'
  if (status >= 500) return 'O servidor não está disponível. Tente novamente mais tarde.'
  return 'Não foi possível concluir a solicitação.'
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
  token?: string
): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', 'Bearer ' + token)

  let response: Response
  try {
    response = await fetch(base + path, { ...init, credentials: 'omit', headers })
  } catch {
    throw new ApiError('Falha de conexão. Confira se a API está disponível.', 0)
  }
  if (response.status === 204) return undefined as T
  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(errorText(payload, response.status), response.status)
  return payload as T
}

export const bookingApi = {
  ownerBusinesses: (token: string) => request<Business[]>('/owner/businesses?limit=100', {}, token),
  createBusiness: (name: string, timezone: string, token: string) =>
    request<Business>('/businesses', {
      method: 'POST', body: JSON.stringify({ name, timezone })
    }, token),
  createProfessional: (businessId: number, name: string, token: string) =>
    request<Professional>('/businesses/' + businessId + '/professionals', {
      method: 'POST', body: JSON.stringify({ name })
    }, token),
  ownerServices: (professionalId: number, token: string) =>
    request<Service[]>('/owner/professionals/' + professionalId + '/services?limit=100', {}, token),
  createService: (professionalId: number, name: string, durationMinutes: number, price: string, token: string) =>
    request<Service>('/professionals/' + professionalId + '/services', {
      method: 'POST', body: JSON.stringify({ name, duration_minutes: durationMinutes, price })
    }, token),
  updateService: (serviceId: number, changes: { name?: string; price?: string; active?: boolean }, token: string) =>
    request<Service>('/services/' + serviceId, {
      method: 'PATCH', body: JSON.stringify(changes)
    }, token),
  ownerHours: (professionalId: number) =>
    request<ScheduleWindow[]>('/professionals/' + professionalId + '/hours'),
  replaceHours: (professionalId: number, windows: ScheduleWindow[], token: string) =>
    request<void>('/professionals/' + professionalId + '/hours', {
      method: 'PUT', body: JSON.stringify({ windows })
    }, token),
  ownerCalendar: (professionalId: number, token: string) =>
    request<Booking[]>('/professionals/' + professionalId + '/bookings?limit=100', {}, token),
  businesses: () => request<Business[]>('/businesses?limit=100'),
  professionals: (businessId: number) =>
    request<Professional[]>('/businesses/' + businessId + '/professionals?limit=100'),
  services: (professionalId: number) =>
    request<Service[]>('/professionals/' + professionalId + '/services?limit=100'),
  availability: (serviceId: number, firstDay: string) =>
    request<Slot[]>('/services/' + serviceId + '/availability?first_day=' + firstDay + '&days=1'),
  register: (username: string, password: string) =>
    request<User>('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
  login: (username: string, password: string) =>
    request<Token>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  me: (token: string) => request<User>('/auth/me', {}, token),
  logout: (token: string) => request<void>('/auth/logout', { method: 'POST' }, token),
  book: (serviceId: number, startsAt: string, token: string) =>
    request<Booking>('/bookings', {
      method: 'POST', body: JSON.stringify({ service_id: serviceId, starts_at: startsAt })
    }, token),
  myBookings: (token: string) => request<Booking[]>('/bookings?limit=100', {}, token),
  cancel: (bookingId: string, token: string) =>
    request<Booking>('/bookings/' + encodeURIComponent(bookingId) + '/cancel', {
      method: 'POST'
    }, token)
}
