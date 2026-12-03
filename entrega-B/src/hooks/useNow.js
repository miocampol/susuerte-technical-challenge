import { useEffect, useState } from 'react'
import { bogotaNow } from '../lib/schedule.js'

/** Bogotá weekday + minutes, refreshed at the top of every minute so open/closed badges stay live. */
export function useNow() {
  const [now, setNow] = useState(() => bogotaNow())

  useEffect(() => {
    let interval
    const tick = () => setNow(bogotaNow())
    const timeout = setTimeout(() => {
      tick()
      interval = setInterval(tick, 60_000)
    }, 60_000 - (Date.now() % 60_000))
    return () => {
      clearTimeout(timeout)
      clearInterval(interval)
    }
  }, [])

  return now
}
