import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError } from '../api/client'
import type { User } from '../api/types'
import { usersApi } from '../api/users'
import { useAuth } from '../auth/context'

export function useUsers() {
  const { session, logout } = useAuth()
  const api = useMemo(() => usersApi(session?.token ?? ''), [session?.token])
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState('')

  const handleError = useCallback(
    (cause: unknown) => {
      // Token vencido o inválido: volver al login
      if (cause instanceof ApiError && cause.status === 401) return logout()
      setError(cause instanceof Error ? cause.message : 'Error inesperado')
    },
    [logout],
  )

  useEffect(() => {
    api.list().then(setUsers).catch(handleError)
    // logout cambia en cada render; solo se recarga si cambia la sesión
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api])

  /** Ejecuta un cambio y recarga la lista. Devuelve false si falla. */
  async function mutate(action: (client: typeof api) => Promise<unknown>) {
    setError('')
    try {
      await action(api)
      setUsers(await api.list())
      return true
    } catch (cause) {
      handleError(cause)
      return false
    }
  }

  return { users, error, mutate, currentUserId: session?.user.id }
}
