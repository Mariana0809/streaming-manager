import { describe, it, expect } from 'vitest'
import { getPeriodRange, getPeriodSubtitle } from './reportPeriods'

const miercoles = new Date(2026, 9, 14) // 14 de octubre de 2026

describe('getPeriodRange', () => {
  it('la semana va de lunes a domingo', () => {
    expect(getPeriodRange('week', miercoles)).toEqual({ start: '2026-10-12', end: '2026-10-18' })
  })

  it('el mes abarca del 1 al último día', () => {
    expect(getPeriodRange('month', miercoles)).toEqual({ start: '2026-10-01', end: '2026-10-31' })
  })

  it('el año abarca de enero a diciembre', () => {
    expect(getPeriodRange('year', miercoles)).toEqual({ start: '2026-01-01', end: '2026-12-31' })
  })
})

describe('getPeriodSubtitle', () => {
  it('el año se nombra solo por su número', () => {
    expect(getPeriodSubtitle('year', miercoles)).toBe('Ganancias de 2026.')
  })

  it('el mes y la semana mencionan el año y los días del rango', () => {
    expect(getPeriodSubtitle('month', miercoles)).toContain('2026')
    expect(getPeriodSubtitle('week', miercoles)).toMatch(/^Semana del .*12.* al .*18.*2026\.$/)
  })
})
