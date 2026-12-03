import { forwardRef, useMemo } from 'react'
import { filtersToQuery } from '../hooks/useUrlFilters.js'
import { isOpen } from '../lib/schedule.js'
import { cleanAddress, normalize, pluralize } from '../lib/text.js'
import Icon from './Icon.jsx'
import StatusPill from './StatusPill.jsx'
import styles from './Points.module.css'

function mapsUrl(p) {
  const query = `${cleanAddress(p.direccion)}, ${p.municipio}, Caldas, Colombia`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

async function sharePoint(p, status) {
  const url = `${window.location.origin}${window.location.pathname}${filtersToQuery({ municipio: p.municipio })}#puntos`
  const text = `${p.nombre} (Susuerte) · ${cleanAddress(p.direccion)}, ${p.municipio} · ${p.horario}${
    status?.state === 'open' ? ' · Abierto ahora' : ''
  }`
  if (navigator.share) {
    try {
      await navigator.share({ title: p.nombre, text, url })
      return
    } catch (err) {
      if (err?.name === 'AbortError') return
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener')
}

const Points = forwardRef(function Points(
  { puntos, servicios, statuses, municipios, filters, update, reset },
  summaryRef,
) {
  const serviceName = useMemo(() => Object.fromEntries(servicios.map((s) => [s.id, s.nombre])), [servicios])

  const results = useMemo(() => {
    const q = normalize(filters.q)
    return puntos.filter((p) => {
      if (filters.municipio && p.municipio !== filters.municipio) return false
      if (filters.servicio && !p.servicios.includes(filters.servicio)) return false
      if (filters.abierto && !isOpen(statuses[p.id])) return false
      if (q && !normalize(`${p.nombre} ${p.municipio} ${p.direccion}`).includes(q)) return false
      return true
    })
  }, [puntos, filters, statuses])

  const groups = useMemo(() => {
    const map = new Map()
    for (const p of results) {
      if (!map.has(p.municipio)) map.set(p.municipio, [])
      map.get(p.municipio).push(p)
    }
    return [...map.entries()]
  }, [results])

  const hasFilters = Boolean(filters.municipio || filters.servicio || filters.q || filters.abierto)
  const summary = [
    pluralize(results.length, 'punto'),
    filters.municipio && `en ${filters.municipio}`,
    filters.servicio && `con ${serviceName[filters.servicio] ?? filters.servicio}`,
    filters.abierto && 'abiertos ahora',
    filters.q && `que coinciden con “${filters.q}”`,
  ]
    .filter(Boolean)
    .join(' ')

  const printKey = JSON.stringify(filters)
  let index = 0

  return (
    <section id="puntos" className={styles.section} aria-labelledby="puntos-title">
      <div className="container">
        <div className="section-head">
          <h2 id="puntos-title">Encuentra tu punto más cercano</h2>
          <p>Busca por municipio o por el servicio que necesitas, y mira al instante si está abierto.</p>
        </div>

        <div className={styles.layout}>
          <form className={styles.filters} onSubmit={(e) => e.preventDefault()} aria-label="Filtros de puntos de venta">
            <div className={styles.field}>
              <label htmlFor="f-q">Buscar</label>
              <div className={styles.searchBox}>
                <Icon name="search" size={20} />
                <input
                  id="f-q"
                  type="search"
                  placeholder="Nombre, municipio o dirección"
                  value={filters.q}
                  onChange={(e) => update({ q: e.target.value })}
                  autoComplete="off"
                  enterKeyHint="search"
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="f-municipio">Municipio</label>
              <select
                id="f-municipio"
                className={styles.select}
                value={filters.municipio}
                onChange={(e) => update({ municipio: e.target.value })}
              >
                <option value="">Todos los municipios</option>
                {municipios.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name} ({m.count})
                  </option>
                ))}
              </select>
            </div>

            <fieldset className={styles.field}>
              <legend>Servicio</legend>
              <div className={styles.serviceChips}>
                <button
                  type="button"
                  className={styles.sChip}
                  aria-pressed={!filters.servicio}
                  onClick={() => update({ servicio: '' })}
                >
                  Todos
                </button>
                {servicios.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={styles.sChip}
                    aria-pressed={filters.servicio === s.id}
                    onClick={() => update({ servicio: filters.servicio === s.id ? '' : s.id })}
                  >
                    <Icon name={s.id} size={18} />
                    {s.nombre}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className={styles.switch}>
              <input
                type="checkbox"
                role="switch"
                checked={filters.abierto}
                onChange={(e) => update({ abierto: e.target.checked })}
              />
              <span className={styles.track} aria-hidden="true" />
              <span>
                <strong>Solo abiertos ahora</strong>
                <small>Según la hora de Colombia</small>
              </span>
            </label>
          </form>

          <div className={styles.results}>
            <div className={styles.summaryRow}>
              <p ref={summaryRef} tabIndex={-1} className={styles.summary} aria-live="polite" aria-atomic="true">
                {summary}
              </p>
              {hasFilters && (
                <button type="button" className={styles.clear} onClick={reset}>
                  Limpiar filtros
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className={styles.empty}>
                <img src="/img/lucky-cierre.webp" alt="" width="264" height="400" loading="lazy" />
                <div>
                  <h3>No encontramos puntos con esos filtros</h3>
                  <p>Prueba con otro municipio o quita algún filtro. ¡Hay un punto Susuerte cerca de ti!</p>
                  <button type="button" className="btn btn-blue btn-sm" onClick={reset}>
                    Ver todos los puntos
                  </button>
                </div>
              </div>
            ) : (
              <div key={printKey} className={styles.groups}>
                {groups.map(([municipio, items]) => (
                  <section key={municipio} className={styles.group} aria-label={municipio}>
                    {!filters.municipio && (
                      <h3 className={styles.groupTitle}>
                        {municipio} <span>{items.length}</span>
                      </h3>
                    )}
                    <ul className={styles.tickets}>
                      {items.map((p) => {
                        const status = statuses[p.id]
                        return (
                          <li key={p.id} className={styles.ticket} style={{ '--i': index++ }}>
                            <div className={styles.ticketTop}>
                              <div className={styles.ticketHead}>
                                <h4>{p.nombre}</h4>
                                <StatusPill status={status} compact />
                              </div>
                              <p className={styles.meta}>
                                <Icon name="pin" size={18} />
                                <span>
                                  {cleanAddress(p.direccion)}, {p.municipio}
                                </span>
                              </p>
                              <p className={styles.meta}>
                                <Icon name="clock" size={18} />
                                <span>
                                  {p.horario}
                                  {status?.detail && <em className={styles.when}>{status.detail}</em>}
                                </span>
                              </p>
                            </div>

                            <div className={styles.perf} aria-hidden="true" />

                            <div className={styles.ticketBottom}>
                              <ul className={styles.tags} aria-label="Servicios disponibles">
                                {p.servicios.map((id) => (
                                  <li key={id} data-active={filters.servicio === id || undefined}>
                                    {serviceName[id] ?? id}
                                  </li>
                                ))}
                              </ul>
                              <div className={styles.actions}>
                                <a
                                  className="btn btn-blue btn-sm"
                                  href={mapsUrl(p)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <Icon name="directions" size={18} />
                                  Cómo llegar
                                  <span className="sr-only"> a {p.nombre} (abre Google Maps)</span>
                                </a>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => sharePoint(p, status)}
                                >
                                  <Icon name="share" size={18} />
                                  Compartir
                                  <span className="sr-only"> {p.nombre}</span>
                                </button>
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            )}
            <p className={styles.note}>Los puntos, direcciones y horarios son ficticios, solo para esta prueba.</p>
          </div>
        </div>
      </div>
    </section>
  )
})

export default Points
