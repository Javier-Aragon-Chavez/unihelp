import { useState, type ReactNode } from 'react'
import { request } from '../api/client'
import type { LoginResponse, RegisterInput } from '../api/types'
import { AuthContext, type Session } from './context'

const STORAGE_KEY = 'unihelp.session'

function readSession(): Session | null {
  const raw = sessionStorage.getItem(STORAGE_KEY)
  return raw ? (JSON.parse(raw) as Session) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)

  async function startSession(path: string, body: unknown) {
    const data = await request<LoginResponse>(path, { method: 'POST', body })
    const next = { token: data.access_token, user: data.user }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
  }

  const login = (email: string, password: string) => startSession('/auth/login', { email, password })
  const register = (input: RegisterInput) => startSession('/auth/register', input)

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }

  return <AuthContext value={{ session, login, register, logout }}>{children}</AuthContext>
}
