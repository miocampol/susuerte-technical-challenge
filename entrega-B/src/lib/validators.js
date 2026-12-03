/** Rules from the brief for the "Sé nuestro aliado" form. Each returns '' when valid. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const FIELD_ORDER = ['nombre', 'cedula', 'municipio', 'correo', 'celular', 'local', 'autorizacion']

const rules = {
  nombre(value) {
    const v = value.trim()
    if (!v) return 'Escribe tu nombre completo.'
    if (v.split(/\s+/).length < 2) return 'Escribe tu nombre y tu apellido.'
    if (/\d/.test(v)) return 'El nombre no debe tener números.'
    return ''
  },
  cedula(value) {
    const v = value.trim()
    if (!v) return 'Escribe tu número de cédula.'
    if (!/^\d+$/.test(v)) return 'Usa solo números, sin puntos ni espacios.'
    if (v.length < 6 || v.length > 10) return 'La cédula debe tener entre 6 y 10 dígitos.'
    return ''
  },
  municipio(value) {
    return value ? '' : 'Elige tu municipio.'
  },
  correo(value) {
    const v = value.trim()
    if (!v) return 'Escribe tu correo electrónico.'
    if (!EMAIL_RE.test(v)) return 'Revisa el correo. Debe verse así: nombre@correo.com'
    return ''
  },
  celular(value) {
    const v = value.trim()
    if (!v) return 'Escribe tu número de celular.'
    if (!/^\d+$/.test(v)) return 'Usa solo números, sin espacios ni guiones.'
    if (!/^3\d{9}$/.test(v)) return 'El celular debe tener 10 dígitos y empezar por 3.'
    return ''
  },
  local(value) {
    return value === 'si' || value === 'no' ? '' : 'Cuéntanos si tienes local comercial.'
  },
  autorizacion(value) {
    return value === true ? '' : 'Debes autorizar el tratamiento de tus datos para continuar.'
  },
}

export function validateField(name, value) {
  return rules[name] ? rules[name](value ?? '') : ''
}

export function validateAll(values) {
  const errors = {}
  for (const name of FIELD_ORDER) {
    const message = validateField(name, values[name])
    if (message) errors[name] = message
  }
  return errors
}
