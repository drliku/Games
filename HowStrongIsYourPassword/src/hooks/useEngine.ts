import { useEffect, useState } from 'react'
import { loadEngine, type Engine } from '../lib/engine'

export interface EngineState {
  engine: Engine | null
  error: boolean
  retry: () => void
}

/** Loads the local zxcvbn estimator once and shares it between sections. */
export function useEngine(): EngineState {
  const [engine, setEngine] = useState<Engine | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    setError(false)
    loadEngine()
      .then((e) => alive && setEngine(e))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [attempt])

  return { engine, error, retry: () => setAttempt((n) => n + 1) }
}
