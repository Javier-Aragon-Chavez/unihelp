export const ROLES = ['SOLICITANTE', 'TECNICO', 'COORDINADOR', 'ADMINISTRADOR'] as const
export type Role = (typeof ROLES)[number]

export interface SessionUser {
  id: string
  email: string
  name: string
  role: Role
}

export interface User extends SessionUser {
  area: string | null
  isActive: boolean
}

export interface LoginResponse {
  access_token: string
  user: SessionUser
}

export interface UserInput {
  email: string
  name: string
  role: Role
  area: string
  password?: string
}
