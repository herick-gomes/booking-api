import { describe, expect, it } from 'vitest'
import { checkWindows } from './OwnerDashboard'
import type { ScheduleWindow } from './types'

const shift = (weekday: number, start_minute: number, end_minute: number): ScheduleWindow =>
  ({ weekday, start_minute, end_minute })

describe('owner weekly schedule editor', () => {
  it('allows split shifts and adjacent windows on the same weekday', () => {
    expect(checkWindows([shift(0, 540, 720), shift(0, 720, 1080)])).toBeNull()
    expect(checkWindows([shift(0, 540, 720), shift(0, 780, 1080)])).toBeNull()
  })

  it('blocks overlapping working windows even if rows are unsorted', () => {
    expect(checkWindows([shift(1, 700, 900), shift(1, 540, 720)])).toContain('sobrepostos')
  })

  it('checks boundaries and 15-minute steps before sending to FastAPI', () => {
    expect(checkWindows([shift(0, 540, 500)])).toContain('15 minutos')
    expect(checkWindows([shift(0, 541, 600)])).toContain('15 minutos')
    expect(checkWindows([shift(0, 540, 1441)])).toContain('15 minutos')
    expect(checkWindows([shift(7, 540, 600)])).toContain('15 minutos')
  })

  it('enforces API maximum number of windows and supports a closed week', () => {
    expect(checkWindows([])).toBeNull()
    expect(checkWindows(Array.from({ length: 29 }, () => shift(0, 540, 600)))).toContain('28 períodos')
  })
})
