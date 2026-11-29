import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

// Loads `path` on mount (and whenever it changes). Pass null to skip.
// `waking` turns true when the free-tier server is asleep and the client is retrying.
export default function useApi(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(!!path)
  const [waking, setWaking] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!path) return
    let cancelled = false
    setLoading(true)
    setError('')
    api(path, { onWaking: () => !cancelled && setWaking(true) })
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => {
        if (!cancelled) { setLoading(false); setWaking(false) }
      })
    return () => { cancelled = true }
  }, [path, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, setData, error, loading, waking, reload }
}
