import { describe, expect, it } from 'vitest'
import { bogotaNow, formatTime, getStatus, parseSchedule } from './schedule.js'

const LUN_SAB = 'Lun a sáb 8:00 a. m. – 8:00 p. m.'
const LUN_DOM = 'Lun a dom 6:00 a. m. – 9:00 p. m.'
const at = (day, h, m = 0) => ({ day, minutes: h * 60 + m })

describe('parseSchedule', () => {
  it('reads a day range and 12h times', () => {
    expect(parseSchedule(LUN_SAB)).toEqual({ days: [1, 2, 3, 4, 5, 6], open: 480, close: 1200 })
  })
  it('includes Sunday for "Lun a dom" and handles half hours', () => {
    expect(parseSchedule('Lun a dom 7:30 a. m. – 7:30 p. m.')).toEqual({
      days: [1, 2, 3, 4, 5, 6, 0],
      open: 450,
      close: 1170,
    })
  })
  it('returns null for text it cannot read', () => {
    expect(parseSchedule('Consultar en el punto')).toBeNull()
  })
})

describe('getStatus', () => {
  it('is open in the middle of the day', () => {
    expect(getStatus(LUN_SAB, at(3, 12))).toMatchObject({ state: 'open', detail: 'Cierra a las 8:00 p. m.' })
  })
  it('warns when closing within an hour', () => {
    expect(getStatus(LUN_SAB, at(3, 19, 15)).state).toBe('closing')
  })
  it('is closed at closing time exactly', () => {
    expect(getStatus(LUN_SAB, at(3, 20)).state).toBe('closed')
  })
  it('says it opens later today before opening time', () => {
    expect(getStatus(LUN_SAB, at(2, 7))).toMatchObject({ state: 'closed', detail: 'Abre hoy a las 8:00 a. m.' })
  })
  it('is closed on Sunday for Mon–Sat points and opens tomorrow', () => {
    expect(getStatus(LUN_SAB, at(0, 12))).toMatchObject({ state: 'closed', detail: 'Abre mañana a las 8:00 a. m.' })
  })
  it('names the weekday when the next opening is further away', () => {
    expect(getStatus(LUN_SAB, at(6, 21))).toMatchObject({ detail: 'Abre el lunes a las 8:00 a. m.' })
  })
  it('stays open on Sunday for Mon–Sun points', () => {
    expect(getStatus(LUN_DOM, at(0, 10)).state).toBe('open')
  })
})

describe('time helpers', () => {
  it('formats Colombian 12h times', () => {
    expect(formatTime(0)).toBe('12:00 a. m.')
    expect(formatTime(750)).toBe('12:30 p. m.')
    expect(formatTime(1170)).toBe('7:30 p. m.')
  })
  it('evaluates in Bogotá time (UTC−5)', () => {
    // 2026-12-07 is a Monday; 01:30 UTC is Sunday 20:30 in Bogotá.
    expect(bogotaNow(new Date('2026-12-07T01:30:00Z'))).toEqual({ day: 0, minutes: 20 * 60 + 30 })
  })
})
