import { describe, it, expect, afterEach, vi } from 'vitest'
import {
  addDays,
  daysBetween,
  daysUntil,
  getMonthRange,
  getWeekRange,
  getYearRange,
  toDateString,
  formatDaysUntil,
  formatDaysUntilLong,
  daysUntilVariant,
} from './dateMath'

afterEach(() => {
  vi.useRealTimers()
})

describe('addDays', () => {
  it('suma días dentro del mismo mes', () => {
    expect(addDays('2026-03-10', 5)).toBe('2026-03-15')
  })

  it('cruza el fin de mes', () => {
    expect(addDays('2026-01-25', 10)).toBe('2026-02-04')
  })

  it('cruza el fin de año', () => {
    expect(addDays('2026-12-20', 30)).toBe('2027-01-19')
  })

  it('contempla los años bisiestos', () => {
    // 2028 es bisiesto: existe el 29 de febrero.
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    // 2026 no lo es: del 28 se pasa directo al 1 de marzo.
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01')
  })

  it('resta días con un número negativo', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('devuelve la misma fecha al sumar cero', () => {
    expect(addDays('2026-03-10', 0)).toBe('2026-03-10')
  })

  // El período estándar de una suscripción.
  it('suma los 30 días de un período completo', () => {
    expect(addDays('2026-01-15', 30)).toBe('2026-02-14')
    expect(addDays('2026-02-15', 30)).toBe('2026-03-17')
  })
})

describe('daysBetween', () => {
  it('cuenta los días entre dos fechas', () => {
    expect(daysBetween('2026-03-01', '2026-03-31')).toBe(30)
  })

  it('devuelve 0 si son la misma fecha', () => {
    expect(daysBetween('2026-03-10', '2026-03-10')).toBe(0)
  })

  it('devuelve negativo si la segunda fecha es anterior', () => {
    expect(daysBetween('2026-03-10', '2026-03-01')).toBe(-9)
  })

  it('cuenta bien cruzando meses y años', () => {
    expect(daysBetween('2026-12-20', '2027-01-19')).toBe(30)
  })

  // Si el cálculo usara horas en vez de días, un cambio de horario dejaría
  // 29,96 días y el mínimo de 30 se rechazaría por error.
  it('no se descuadra con los cambios de horario de verano', () => {
    expect(daysBetween('2026-03-01', '2026-03-31')).toBe(30)
    expect(daysBetween('2026-10-15', '2026-11-14')).toBe(30)
  })

  it('es coherente con addDays', () => {
    expect(daysBetween('2026-05-05', addDays('2026-05-05', 30))).toBe(30)
  })
})

describe('daysUntil', () => {
  function freezeToday(isoDate) {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(`${isoDate}T14:30:00`))
  }

  it('devuelve 0 el mismo día del vencimiento', () => {
    freezeToday('2026-03-10')
    expect(daysUntil('2026-03-10')).toBe(0)
  })

  it('devuelve positivo para una fecha futura', () => {
    freezeToday('2026-03-10')
    expect(daysUntil('2026-03-20')).toBe(10)
  })

  it('devuelve negativo para una fecha ya vencida', () => {
    freezeToday('2026-03-10')
    expect(daysUntil('2026-03-01')).toBe(-9)
  })

  // Aunque "ahora" sean las 14:30, el día de vencimiento sigue contando entero.
  it('ignora la hora del día', () => {
    freezeToday('2026-03-10')
    expect(daysUntil('2026-03-11')).toBe(1)
  })
})

describe('toDateString', () => {
  it('formatea con ceros a la izquierda', () => {
    expect(toDateString(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(toDateString(new Date(2026, 11, 25))).toBe('2026-12-25')
  })

  // El punto de esta función: informa el día LOCAL, no el de UTC. Con
  // toISOString() la fecha se corre según la zona horaria de quien la usa.
  // Se prueban los dos bordes del día porque cuál de los dos se rompe
  // depende de si la zona está atrasada o adelantada respecto de UTC.
  it('no se corre de día a la noche', () => {
    expect(toDateString(new Date(2026, 4, 31, 23, 0, 0))).toBe('2026-05-31')
  })

  it('no se corre de día a la madrugada', () => {
    expect(toDateString(new Date(2026, 4, 1, 0, 30, 0))).toBe('2026-05-01')
  })

  it('no se corre de mes ni de año en el cambio de fecha', () => {
    expect(toDateString(new Date(2026, 11, 31, 23, 30, 0))).toBe('2026-12-31')
    expect(toDateString(new Date(2027, 0, 1, 0, 15, 0))).toBe('2027-01-01')
  })
})

describe('getMonthRange', () => {
  it('devuelve el primer y el último día de un mes de 31', () => {
    expect(getMonthRange(new Date(2026, 6, 15))).toEqual({ start: '2026-07-01', end: '2026-07-31' })
  })

  it('devuelve el primer y el último día de un mes de 30', () => {
    expect(getMonthRange(new Date(2026, 8, 15))).toEqual({ start: '2026-09-01', end: '2026-09-30' })
  })

  it('resuelve febrero según el año', () => {
    expect(getMonthRange(new Date(2026, 1, 10)).end).toBe('2026-02-28')
    expect(getMonthRange(new Date(2028, 1, 10)).end).toBe('2028-02-29')
  })

  it('funciona parada el primer día del mes', () => {
    expect(getMonthRange(new Date(2026, 0, 1))).toEqual({ start: '2026-01-01', end: '2026-01-31' })
  })

  it('funciona parada el último día del mes', () => {
    expect(getMonthRange(new Date(2026, 11, 31))).toEqual({ start: '2026-12-01', end: '2026-12-31' })
  })

  it('no se corre de mes en el último día a la noche', () => {
    expect(getMonthRange(new Date(2026, 4, 31, 23, 59, 59))).toEqual({
      start: '2026-05-01',
      end: '2026-05-31',
    })
  })

  it('no se corre de mes en el primer día a la medianoche', () => {
    expect(getMonthRange(new Date(2026, 4, 1, 0, 0, 0))).toEqual({
      start: '2026-05-01',
      end: '2026-05-31',
    })
  })

  // Este era el bug: toISOString() pasa a UTC y, en zonas horarias
  // adelantadas, la medianoche local del día 1 cae en el mes anterior.
  it('el día que informa es el local, no el de UTC', () => {
    const primero = new Date(2026, 4, 1, 0, 0, 0)
    const { start } = getMonthRange(primero)

    expect(start).toBe('2026-05-01')
    expect(start.slice(0, 7)).toBe('2026-05')
  })

  it('usa el mes actual si no se le pasa una fecha', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 2, 17, 9, 0, 0))

    expect(getMonthRange()).toEqual({ start: '2026-03-01', end: '2026-03-31' })
  })
})

describe('getWeekRange', () => {
  it('va de lunes a domingo para un día de entre semana', () => {
    // 2026-10-14 es miércoles
    expect(getWeekRange(new Date(2026, 9, 14))).toEqual({ start: '2026-10-12', end: '2026-10-18' })
  })

  it('el lunes es el primer día de su semana', () => {
    expect(getWeekRange(new Date(2026, 9, 12))).toEqual({ start: '2026-10-12', end: '2026-10-18' })
  })

  it('el domingo pertenece a la semana que termina ese día', () => {
    expect(getWeekRange(new Date(2026, 9, 18, 23, 59, 59))).toEqual({ start: '2026-10-12', end: '2026-10-18' })
  })

  it('cruza el fin de mes', () => {
    // 2026-10-29 es jueves
    expect(getWeekRange(new Date(2026, 9, 29))).toEqual({ start: '2026-10-26', end: '2026-11-01' })
  })

  it('cruza el fin de año', () => {
    // 2026-12-31 es jueves
    expect(getWeekRange(new Date(2026, 11, 31))).toEqual({ start: '2026-12-28', end: '2027-01-03' })
  })
})

describe('getYearRange', () => {
  it('abarca del 1 de enero al 31 de diciembre', () => {
    expect(getYearRange(new Date(2026, 5, 15))).toEqual({ start: '2026-01-01', end: '2026-12-31' })
  })

  it('el último día del año sigue en el mismo año', () => {
    expect(getYearRange(new Date(2026, 11, 31, 23, 59, 59))).toEqual({ start: '2026-01-01', end: '2026-12-31' })
  })
})

describe('formatDaysUntil', () => {
  it('describe una suscripción vencida', () => {
    expect(formatDaysUntil(-5)).toBe('Vencida hace 5d')
  })

  it('describe el vencimiento de hoy', () => {
    expect(formatDaysUntil(0)).toBe('Vence hoy')
  })

  it('describe un vencimiento futuro', () => {
    expect(formatDaysUntil(12)).toBe('Vence en 12d')
  })
})

describe('formatDaysUntilLong', () => {
  it('describe lo vencido con la unidad en singular o plural', () => {
    expect(formatDaysUntilLong(-1)).toBe('Vencida hace 1 día')
    expect(formatDaysUntilLong(-13)).toBe('Vencida hace 13 días')
  })

  it('usa palabras para hoy y mañana', () => {
    expect(formatDaysUntilLong(0)).toBe('Vence hoy')
    expect(formatDaysUntilLong(1)).toBe('Vence mañana')
  })

  it('describe un vencimiento futuro en días', () => {
    expect(formatDaysUntilLong(7)).toBe('Vence en 7 días')
  })
})

describe('daysUntilVariant', () => {
  it('marca en rojo lo vencido', () => {
    expect(daysUntilVariant(-1)).toBe('danger')
  })

  it('avisa en ámbar hasta 3 días antes', () => {
    expect(daysUntilVariant(0)).toBe('warning')
    expect(daysUntilVariant(3)).toBe('warning')
  })

  it('deja en neutro lo que falta más de 3 días', () => {
    expect(daysUntilVariant(4)).toBe('neutral')
    expect(daysUntilVariant(30)).toBe('neutral')
  })
})
