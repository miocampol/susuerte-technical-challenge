import { useRef, useState } from 'react'
import { FIELD_ORDER, validateAll, validateField } from '../lib/validators.js'
import Icon from './Icon.jsx'
import styles from './AllyForm.module.css'

/** All 27 municipalities of Caldas: allies are often needed where there is no point yet. */
const MUNICIPIOS_CALDAS = [
  'Aguadas', 'Anserma', 'Aranzazu', 'Belalcázar', 'Chinchiná', 'Filadelfia', 'La Dorada', 'La Merced',
  'Manizales', 'Manzanares', 'Marmato', 'Marquetalia', 'Marulanda', 'Neira', 'Norcasia', 'Pácora',
  'Palestina', 'Pensilvania', 'Riosucio', 'Risaralda', 'Salamina', 'Samaná', 'San José', 'Supía',
  'Victoria', 'Villamaría', 'Viterbo',
]

const EMPTY = { nombre: '', cedula: '', municipio: '', correo: '', celular: '', local: '', autorizacion: false }

const BENEFITS = [
  { icon: 'store', text: 'Ofrece en tu negocio chance, giros, recargas y pago de servicios.' },
  { icon: 'users', text: 'Atrae más visitas: la gente vuelve a donde resuelve sus vueltas.' },
  { icon: 'handshake', text: 'Te acompañamos en todo el proceso para empezar.' },
]

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className={styles.error}>
      <Icon name="alert" size={18} />
      {message}
    </p>
  )
}

export default function AllyForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [success, setSuccess] = useState('')
  const successRef = useRef(null)

  const setValue = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    if (success) setSuccess('')
    if (touched[name]) setErrors((e) => ({ ...e, [name]: validateField(name, value) }))
  }

  const onBlur = (name) => {
    setTouched((t) => ({ ...t, [name]: true }))
    setErrors((e) => ({ ...e, [name]: validateField(name, values[name]) }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const found = validateAll(values)
    setErrors(found)
    setTouched(Object.fromEntries(FIELD_ORDER.map((n) => [n, true])))

    const first = FIELD_ORDER.find((n) => found[n])
    if (first) {
      document.getElementById(first === 'local' ? 'f-local-si' : `f-${first}`)?.focus()
      return
    }

    setSuccess(values.nombre.trim().split(/\s+/)[0])
    setValues(EMPTY)
    setTouched({})
    setErrors({})
    requestAnimationFrame(() => successRef.current?.focus())
  }

  /** Props shared by every text-like control. */
  const control = (name, hint) => {
    const describedBy = [hint && `f-${name}-hint`, errors[name] && `f-${name}-error`].filter(Boolean).join(' ')
    return {
      id: `f-${name}`,
      name,
      value: values[name],
      onChange: (e) => setValue(name, e.target.value),
      onBlur: () => onBlur(name),
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': describedBy || undefined,
      'aria-required': true,
    }
  }

  return (
    <section id="aliado" className={`${styles.section} on-blue`} aria-labelledby="aliado-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.intro}>
          <h2 id="aliado-title">Sé nuestro aliado</h2>
          <p className={styles.lead}>
            ¿Tienes un negocio o quieres ser asesor comercial? Únete a la red Susuerte y lleva más servicios a tu
            barrio.
          </p>
          <ul className={styles.benefits}>
            {BENEFITS.map((b) => (
              <li key={b.icon}>
                <span className={styles.bIcon}>
                  <Icon name={b.icon} size={22} />
                </span>
                {b.text}
              </li>
            ))}
          </ul>
          <img
            className={styles.lucky}
            src="/img/lucky-cierre.webp"
            alt=""
            width="264"
            height="400"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className={styles.card}>
          {success && (
            <div ref={successRef} tabIndex={-1} className={styles.success} role="status">
              <span className={styles.successIcon}>
                <Icon name="check" size={24} />
              </span>
              <div>
                <p className={styles.successTitle}>¡Gracias, {success}! Recibimos tu solicitud.</p>
                <p>Pronto te contactaremos al celular o correo que registraste.</p>
                <p className={styles.demo}>Demostración: los datos no se envían a ningún servidor.</p>
              </div>
            </div>
          )}

          <form className={styles.form} onSubmit={onSubmit} noValidate>
            <p className={styles.required}>Todos los campos son obligatorios.</p>

            <div className={`${styles.field} ${styles.full}`}>
              <label htmlFor="f-nombre">Nombre completo</label>
              <input type="text" autoComplete="name" {...control('nombre')} />
              <FieldError id="f-nombre-error" message={errors.nombre} />
            </div>

            <div className={styles.field}>
              <label htmlFor="f-cedula">Cédula</label>
              <input type="text" inputMode="numeric" autoComplete="off" maxLength={12} {...control('cedula', true)} />
              <p id="f-cedula-hint" className={styles.hint}>
                Solo números, de 6 a 10 dígitos.
              </p>
              <FieldError id="f-cedula-error" message={errors.cedula} />
            </div>

            <div className={styles.field}>
              <label htmlFor="f-municipio">Municipio</label>
              <select className={styles.select} {...control('municipio')}>
                <option value="">Elige tu municipio</option>
                {MUNICIPIOS_CALDAS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <FieldError id="f-municipio-error" message={errors.municipio} />
            </div>

            <div className={styles.field}>
              <label htmlFor="f-correo">Correo electrónico</label>
              <input type="email" autoComplete="email" inputMode="email" {...control('correo')} />
              <FieldError id="f-correo-error" message={errors.correo} />
            </div>

            <div className={styles.field}>
              <label htmlFor="f-celular">Celular</label>
              <input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={12} {...control('celular', true)} />
              <p id="f-celular-hint" className={styles.hint}>
                10 dígitos, empieza por 3.
              </p>
              <FieldError id="f-celular-error" message={errors.celular} />
            </div>

            <fieldset
              className={`${styles.field} ${styles.full}`}
              aria-describedby={errors.local ? 'f-local-error' : undefined}
            >
              <legend>¿Tienes local comercial?</legend>
              <div className={styles.segmented}>
                {[
                  ['si', 'Sí, tengo local'],
                  ['no', 'No, todavía no'],
                ].map(([value, label]) => (
                  <label key={value} className={styles.option}>
                    <input
                      type="radio"
                      id={`f-local-${value}`}
                      name="local"
                      value={value}
                      checked={values.local === value}
                      onChange={() => {
                        setValue('local', value)
                        setTouched((t) => ({ ...t, local: true }))
                        setErrors((er) => ({ ...er, local: '' }))
                      }}
                      aria-invalid={errors.local ? true : undefined}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <FieldError id="f-local-error" message={errors.local} />
            </fieldset>

            <div className={`${styles.field} ${styles.full}`}>
              <label className={styles.consent}>
                <input
                  type="checkbox"
                  id="f-autorizacion"
                  checked={values.autorizacion}
                  onChange={(e) => {
                    setValue('autorizacion', e.target.checked)
                    setTouched((t) => ({ ...t, autorizacion: true }))
                    setErrors((er) => ({ ...er, autorizacion: validateField('autorizacion', e.target.checked) }))
                  }}
                  aria-invalid={errors.autorizacion ? true : undefined}
                  aria-describedby={errors.autorizacion ? 'f-autorizacion-error' : undefined}
                  aria-required="true"
                />
                <span>
                  Autorizo a Susuerte S.A. el tratamiento de mis datos personales, conforme a la Ley 1581 de 2012 y su{' '}
                  <a href="#aliado">política de tratamiento de datos</a>.
                </span>
              </label>
              <FieldError id="f-autorizacion-error" message={errors.autorizacion} />
            </div>

            <button type="submit" className={`btn btn-primary ${styles.submit}`}>
              Enviar solicitud
              <Icon name="arrow" size={20} />
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
