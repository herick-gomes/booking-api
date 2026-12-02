import { describe, expect, it } from 'vitest'
import { initialLanguage, translate } from './i18n'
import { formatPrice, formatTime } from './date'

describe('booking localization', () => {
  it('defaults to English without saved preference', () => {
    expect(initialLanguage()).toBe('en')
  })
  it('translates core navigation and preserves dynamic booking IDs', () => {
    expect(translate('en', 'Meus horários')).toBe('My appointments')
    expect(translate('es', 'Meus horários')).toBe('Mis citas')
    expect(translate('pt', 'Meus horários')).toBe('Meus horários')
    expect(translate('en', 'Agendamento demonstrativo confirmado! Código: 123')).toBe('Demo booking confirmed! Code: 123')
  })
  it('translates known server errors and preserves unknown messages', () => {
    expect(translate('es', 'Invalid credentials.')).toBe('Credenciales inválidas.')
    expect(translate('pt', 'Invalid credentials.')).toBe('Credenciais inválidas.')
    expect(translate('en', 'custom message')).toBe('custom message')
  })
  it('changes display locale without changing currency or time zone', () => {
    expect(formatPrice(100, 'en-US')).toContain('100.00')
    expect(formatPrice(100, 'pt-BR')).toContain('100,00')
    expect(formatTime('2026-12-02T13:00:00Z', 'America/Sao_Paulo', 'en-US')).toBe('10:00')
  })
})
