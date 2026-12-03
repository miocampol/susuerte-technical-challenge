import { describe, expect, it } from 'vitest'
import { validateAll, validateField } from './validators.js'

const valid = {
  nombre: 'Ana María Gómez',
  cedula: '1053123456',
  municipio: 'Chinchiná',
  correo: 'ana.gomez@correo.com',
  celular: '3101234567',
  local: 'si',
  autorizacion: true,
}

describe('validateAll', () => {
  it('accepts a complete, valid application', () => {
    expect(validateAll(valid)).toEqual({})
  })
  it('requires every field', () => {
    expect(Object.keys(validateAll({}))).toEqual([
      'nombre', 'cedula', 'municipio', 'correo', 'celular', 'local', 'autorizacion',
    ])
  })
})

describe('cédula', () => {
  it.each([
    ['12a456', 'Usa solo números'],
    ['1.053.123', 'Usa solo números'],
    ['12345', 'entre 6 y 10'],
    ['12345678901', 'entre 6 y 10'],
  ])('rejects %s', (value, message) => {
    expect(validateField('cedula', value)).toContain(message)
  })
  it.each(['123456', '1234567890'])('accepts %s', (value) => {
    expect(validateField('cedula', value)).toBe('')
  })
})

describe('celular', () => {
  it.each(['2101234567', '310123456', '31012345678', '310 123 4567'])('rejects %s', (value) => {
    expect(validateField('celular', value)).not.toBe('')
  })
  it('accepts 10 digits starting with 3', () => {
    expect(validateField('celular', '3001234567')).toBe('')
  })
})

describe('correo and others', () => {
  it.each(['ana', 'ana@', 'ana@correo', 'ana @correo.com'])('rejects email %s', (value) => {
    expect(validateField('correo', value)).not.toBe('')
  })
  it('asks for first and last name', () => {
    expect(validateField('nombre', 'Ana')).toContain('apellido')
  })
  it('requires the data-processing consent', () => {
    expect(validateField('autorizacion', false)).not.toBe('')
  })
})
