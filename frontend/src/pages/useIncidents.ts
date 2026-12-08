import { useEffect, useMemo, useState } from 'react'
import { ApiError } from '../api/client'
import { incidentsApi } from '../api/incidents'
import type { Incident, IncidentInput, User } from '../api/types'
import { usersApi } from '../api/users'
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

  // Solo quien asigna necesita la lista de técnicos
  const canAssign = session?.user.role === 'COORDINADOR' || session?.user.role === 'ADMINISTRADOR'
  const [technicians, setTechnicians] = useState<User[]>([])

  useEffect(() => {
    if (!canAssign) return
    usersApi(session?.token ?? '')
      .list()
      .then((users) => setTechnicians(users.filter((user) => user.role === 'TECNICO' && user.isActive)))
      .catch(handleError)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, canAssign])

  /** Ejecuta un cambio y recarga la lista. Devuelve false si falla. */
  async function mutate(action: (client: typeof api) => Promise<unknown>) {
    setError('')
    try {
      await action(api)
      setIncidents(await api.list())
      return true
    } catch (cause) {
      handleError(cause)
      return false
    }
  }

  const create = (input: IncidentInput) => mutate((client) => client.create(input))
  const loadHistory = (id: string) =>
    api.history(id).catch((cause: unknown) => {
      handleError(cause)
      return []
    })

  return { incidents, error, create, mutate, loadHistory, technicians, canAssign, userId: session?.user.id }
}
