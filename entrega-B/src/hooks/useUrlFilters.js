import { useCallback, useEffect, useState } from 'react'

export const EMPTY_FILTERS = { municipio: '', servicio: '', q: '', abierto: false }

function readFromUrl() {
  const params = new URLSearchParams(window.location.search)
  return {
    municipio: params.get('municipio') ?? '',
    servicio: params.get('servicio') ?? '',
    q: params.get('q') ?? '',
    abierto: params.get('abierto') === '1',
  }
}

export function filtersToQuery(filters) {
  const params = new URLSearchParams()
  if (filters.municipio) params.set('municipio', filters.municipio)
  if (filters.servicio) params.set('servicio', filters.servicio)
  if (filters.q) params.set('q', filters.q)
  if (filters.abierto) params.set('abierto', '1')
  const query = params.toString()
  return query ? `?${query}` : ''
}

/** Point-finder filters mirrored in the URL, so a shared link opens already filtered. */
export function useUrlFilters() {
  const [filters, setFilters] = useState(readFromUrl)

  useEffect(() => {
    const url = `${window.location.pathname}${filtersToQuery(filters)}${window.location.hash}`
    window.history.replaceState(null, '', url)
  }, [filters])

  const update = useCallback((patch) => setFilters((f) => ({ ...f, ...patch })), [])
  const reset = useCallback(() => setFilters(EMPTY_FILTERS), [])

  return { filters, update, reset }
}
