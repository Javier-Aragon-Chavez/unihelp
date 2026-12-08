import { useEffect, useMemo, useState } from 'react'
import { ApiError } from '../api/client'
import { incidentsApi } from '../api/incidents'
import type { Incident, IncidentInput } from '../api/types'
import { useAuth } from '../auth/context'

export function useIncidents() {
  const { session, logout } = useAuth()
  const api = useMemo(() => incidentsApi(session?.token ?? ''), [session?.token])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [error, setError] = useState('')

  function handleError(cause: unknown) {
    // Token vencido o inválido: volver al login
    if (cause instanceof ApiError && cause.status === 401) return logout()
    setError(cause instanceof Error ? cause.message : 'Error inesperado')
  }

  useEffect(() => {
    api.list().then(setIncidents).catch(handleError)
    // handleError cambia en cada render; solo se recarga si cambia la sesión
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api])

  /** Registra una incidencia y recarga la lista. Devuelve false si falla. */
  async function create(input: IncidentInput) {
    setError('')
    try {
      await api.create(input)
      setIncidents(await api.list())
      return true
    } catch (cause) {
      handleError(cause)
      return false
    }
  }

  return { incidents, error, create }
}
