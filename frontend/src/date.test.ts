import { describe, expect, it } from 'vitest'
import { addDays, formatPrice, localDay, formatTime } from './date'

describe('timezone-aware scheduling', () => {
  it('derives the business day rather than the computer UTC day', () => {
    expect(localDay('America/Sao_Paulo', new Date('2026-12-02T01:00:00Z'))).toBe('2026-12-01')
  })
  it('handles calendar boundaries without naive local-time arithmetic', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('displays ISO slots using the business timezone and BRL amounts', () => {
    expect(formatTime('2026-12-02T14:30:00Z', 'America/Sao_Paulo')).toBe('11:30')
    expect(formatPrice('119.90')).toContain('119,90')
  })
})
