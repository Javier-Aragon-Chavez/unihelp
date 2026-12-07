import { useState, type ReactNode } from 'react'
import { request } from '../api/client'
import type { LoginResponse } from '../api/types'
import { AuthContext, type Session } from './context'

const STORAGE_KEY = 'unihelp.session'

function readSession(): Session | null {
  const raw = sessionStorage.getItem(STORAGE_KEY)
  return raw ? (JSON.parse(raw) as Session) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)

  async function login(email: string, password: string) {
    const data = await request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    const next = { token: data.access_token, user: data.user }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }

  return <AuthContext value={{ session, login, logout }}>{children}</AuthContext>
}
