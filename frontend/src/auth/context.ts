import { createContext, useContext } from 'react'
import type { RegisterInput, SessionUser } from '../api/types'

export interface Session {
  token: string
  user: SessionUser
}

export interface AuthContextValue {
  session: Session | null
  login: (email: string, password: string) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth requiere AuthProvider')
  return value
}
