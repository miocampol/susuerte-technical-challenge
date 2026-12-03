import { useState } from 'react'
import { isOpen } from '../lib/schedule.js'
import { pluralize } from '../lib/text.js'
import Icon from './Icon.jsx'
import StatusPill from './StatusPill.jsx'
import styles from './Hero.module.css'

const CATEGORY_META = {
  Juegos: { label: 'Juega', icon: 'chance' },
  'Pagos y recaudos': { label: 'Paga y recarga', icon: 'recaudos' },
  'Servicios financieros': { label: 'Envía dinero', icon: 'giros' },
  Seguros: { label: 'Asegura', icon: 'soat' },
}

export default function Hero({ puntos, statuses, municipios, categories, onFind, onCategory, filters }) {
  const [municipio, setMunicipio] = useState(filters.municipio)
  const openCount = puntos.filter((p) => isOpen(statuses[p.id])).length
  const featured = puntos.find((p) => isOpen(statuses[p.id])) ?? puntos[0]

  const submit = (e) => {
    e.preventDefault()
    onFind(municipio)
  }

  return (
    <section id="inicio" className={`${styles.hero} on-blue`} aria-labelledby="hero-title">
      <div className={styles.bg} aria-hidden="true">
        <svg className={styles.star} viewBox="0 0 200 200" focusable="false">
          <path d="M100 14l24.7 50.1 55.3 8-40 39 9.4 55.1L100 140.2l-49.4 26 9.4-55.1-40-39 55.3-8z" />
        </svg>
      </div>

      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            Todo lo que necesitas, en un <span className={styles.mark}>punto Susuerte</span>
          </h1>
          <p className={styles.subtitle}>Juega, paga, recarga y envía dinero cerca de ti.</p>

          <div className={styles.finderWrap}>
            <img
              className={styles.luckyPeek}
              src="/img/personaje-login.webp"
              alt=""
              width="480"
              height="480"
              aria-hidden="true"
            />
            <form className={styles.finder} onSubmit={submit} role="search" aria-label="Buscar puntos de venta">
              <label htmlFor="hero-municipio" className={styles.finderLabel}>
                <Icon name="pin" size={20} />
                ¿En qué municipio estás?
              </label>
              <div className={styles.finderRow}>
                <select
                  id="hero-municipio"
                  className={styles.select}
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                >
                  <option value="">Todos los municipios</option>
                  {municipios.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name} ({m.count})
                    </option>
                  ))}
                </select>
                <button type="submit" className={`btn btn-primary ${styles.findBtn}`}>
                  Encuentra tu punto
                  <Icon name="arrow" size={20} />
                </button>
              </div>
              {puntos.length > 0 && (
                <p className={styles.live}>
                  <span className={styles.liveDot} aria-hidden="true" />
                  {openCount > 0
                    ? `${pluralize(openCount, 'punto abierto', 'puntos abiertos')} ahora de ${puntos.length}`
                    : 'Todos los puntos están cerrados en este momento'}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className={styles.visual} aria-hidden="true">
          <img
            className={styles.lucky}
            src="/img/personaje-login.webp"
            alt=""
            width="480"
            height="480"
            fetchPriority="high"
          />
          {featured && (
            <div className={styles.ticket}>
              <p className={styles.ticketName}>{featured.nombre}</p>
              <p className={styles.ticketPlace}>{featured.municipio}</p>
              <StatusPill status={statuses[featured.id]} compact />
            </div>
          )}
        </div>
      </div>

      <div className={`container ${styles.tilesWrap}`}>
        <ul className={styles.tiles} aria-label="Accesos rápidos al portafolio">
          {categories.map((c) => {
            const meta = CATEGORY_META[c.name] ?? { label: c.name, icon: 'chance' }
            return (
              <li key={c.name}>
                <button type="button" className={styles.tile} onClick={() => onCategory(c.name)}>
                  <span className={styles.tileIcon}>
                    <Icon name={meta.icon} size={26} />
                  </span>
                  <span className={styles.tileText}>
                    <strong>{meta.label}</strong>
                    <span>{pluralize(c.count, 'servicio')}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
