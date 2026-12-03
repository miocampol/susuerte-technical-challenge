import { useMemo, useRef, useState } from 'react'
import AllyForm from './components/AllyForm.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Points from './components/Points.jsx'
import Services from './components/Services.jsx'
import { useData } from './hooks/useData.js'
import { useNow } from './hooks/useNow.js'
import { EMPTY_FILTERS, useUrlFilters } from './hooks/useUrlFilters.js'
import { getStatus } from './lib/schedule.js'

/** Unique values with counts, in order of first appearance. */
function countBy(items, key) {
  const map = new Map()
  for (const item of items) map.set(item[key], (map.get(item[key]) ?? 0) + 1)
  return [...map].map(([name, count]) => ({ name, count }))
}

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' })
}

export default function App() {
  const { status, servicios, puntos, retry } = useData()
  const now = useNow()
  const { filters, update, reset } = useUrlFilters()
  const [category, setCategory] = useState('')
  const summaryRef = useRef(null)

  const statuses = useMemo(
    () => Object.fromEntries(puntos.map((p) => [p.id, getStatus(p.horario, now)])),
    [puntos, now],
  )
  const municipios = useMemo(() => countBy(puntos, 'municipio'), [puntos])
  const categories = useMemo(() => countBy(servicios, 'categoria'), [servicios])

  const goToResults = () => {
    scrollToId('puntos')
    // Move focus to the live results line so keyboard and screen-reader users land on the answer.
    setTimeout(() => summaryRef.current?.focus({ preventScroll: true }), 400)
  }

  const findInMunicipio = (municipio) => {
    update({ ...EMPTY_FILTERS, municipio })
    goToResults()
  }

  const findService = (servicio) => {
    update({ servicio, abierto: false, q: '' })
    goToResults()
  }

  const pickCategory = (name) => {
    setCategory(name)
    scrollToId('servicios')
  }

  return (
    <>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <Hero
          puntos={puntos}
          statuses={statuses}
          municipios={municipios}
          categories={categories}
          filters={filters}
          onFind={findInMunicipio}
          onCategory={pickCategory}
        />

        {status === 'error' ? (
          <section className="container load-error" role="alert">
            <h2>No pudimos cargar los servicios y puntos</h2>
            <p>Revisa tu conexión a internet e inténtalo de nuevo.</p>
            <button type="button" className="btn btn-blue" onClick={retry}>
              Reintentar
            </button>
          </section>
        ) : status === 'loading' ? (
          <div className="container load-state" aria-live="polite">
            <span className="load-spinner" aria-hidden="true" />
            Cargando servicios y puntos…
          </div>
        ) : (
          <>
            <Services
              servicios={servicios}
              puntos={puntos}
              categories={categories}
              category={category}
              onCategory={setCategory}
              onFindService={findService}
            />
            <Points
              ref={summaryRef}
              puntos={puntos}
              servicios={servicios}
              statuses={statuses}
              municipios={municipios}
              filters={filters}
              update={update}
              reset={reset}
            />
          </>
        )}

        <AllyForm />
      </main>
      <Footer />
    </>
  )
}
