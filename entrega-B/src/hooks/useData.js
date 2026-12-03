import { useCallback, useEffect, useState } from 'react'

const base = import.meta.env.BASE_URL

async function getJson(path) {
  const res = await fetch(`${base}${path}`)
  if (!res.ok) throw new Error(`${path}: ${res.status}`)
  return res.json()
}

/** Loads both JSON files from /public/data. Mercadeo can update them without a rebuild. */
export function useData() {
  const [state, setState] = useState({ status: 'loading', servicios: [], puntos: [] })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    Promise.all([getJson('data/servicios.json'), getJson('data/puntos-de-venta.json')])
      .then(([servicios, puntos]) => {
        if (!cancelled) setState({ status: 'ready', servicios, puntos })
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', servicios: [], puntos: [] })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }))
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, retry }
}
