import { useMemo } from 'react'
import { pluralize } from '../lib/text.js'
import Icon from './Icon.jsx'
import styles from './Services.module.css'

const TONES = {
  Juegos: 'amarillo',
  'Pagos y recaudos': 'claro',
  'Servicios financieros': 'azul',
  Seguros: 'noche',
}

export default function Services({ servicios, puntos, categories, category, onCategory, onFindService }) {
  const visible = useMemo(
    () => (category ? servicios.filter((s) => s.categoria === category) : servicios),
    [servicios, category],
  )

  const availability = useMemo(() => {
    const counts = {}
    for (const s of servicios) counts[s.id] = puntos.filter((p) => p.servicios.includes(s.id)).length
    return counts
  }, [servicios, puntos])

  return (
    <section id="servicios" className={styles.section} aria-labelledby="servicios-title">
      <div className="container">
        <div className="section-head">
          <h2 id="servicios-title">¿Qué puedes hacer en un punto Susuerte?</h2>
          <p>Mucho más que chance y lotería. Elige una categoría y mira en qué puntos lo encuentras.</p>
        </div>

        <div className={styles.chips} role="group" aria-label="Filtrar servicios por categoría">
          <button
            type="button"
            className={styles.chip}
            aria-pressed={!category}
            onClick={() => onCategory('')}
          >
            Todos <span className={styles.count}>{servicios.length}</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              type="button"
              className={styles.chip}
              aria-pressed={category === c.name}
              onClick={() => onCategory(c.name)}
            >
              {c.name} <span className={styles.count}>{c.count}</span>
            </button>
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          {`Mostrando ${pluralize(visible.length, 'servicio')}${category ? ` de ${category}` : ''}`}
        </p>

        <ul className={styles.grid} key={category || 'todos'}>
          {visible.map((s, i) => (
            <li key={s.id} className={styles.card} style={{ '--i': i }}>
              <div className={styles.top}>
                <span className={styles.icon} data-tone={TONES[s.categoria] ?? 'claro'}>
                  <Icon name={s.id} size={28} />
                </span>
                {s.nuevo && <span className={styles.new}>Nuevo</span>}
              </div>
              <h3 className={styles.name}>{s.nombre}</h3>
              <p className={styles.desc}>{s.descripcion}</p>
              <p className={styles.cat}>{s.categoria}</p>
              <div className={styles.foot}>
                <button type="button" className={styles.where} onClick={() => onFindService(s.id)}>
                  <span>
                    ¿Dónde lo encuentro?
                    <small>
                      {availability[s.id] > 0
                        ? `En ${pluralize(availability[s.id], 'punto')}`
                        : 'Pregunta en tu punto más cercano'}
                    </small>
                  </span>
                  <Icon name="arrow" size={20} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
