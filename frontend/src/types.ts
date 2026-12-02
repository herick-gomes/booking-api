export type Business = { id: number; name: string; timezone: string }
export type Professional = { id: number; business_id: number; name: string; active: boolean }
export type Service = {
  id: number
  professional_id: number
  name: string
  duration_minutes: number
  price: string
  active: boolean
}
export type Slot = { starts_at: string; ends_at: string }
export type User = { id: number; username: string }
export type Token = { access_token: string; token_type: string; expires_in: number }
export type Booking = {
  id: string
  customer_id: number
  professional_id: number
  service_id: number
  service_name: string
  duration_minutes: number
  price: string
  starts_at: string
  ends_at: string
  status: 'confirmed' | 'cancelled' | string
  version: number
}

export type ScheduleWindow = { weekday: number; start_minute: number; end_minute: number }
