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

export interface RegisterInput {
  name: string
  email: string
  area: string
  password: string
}

export const CATEGORIES = ['HARDWARE', 'SOFTWARE', 'RED', 'INFRAESTRUCTURA', 'OTRO'] as const
export type IncidentCategory = (typeof CATEGORIES)[number]

export const PRIORITIES = ['BAJA', 'MEDIA', 'ALTA'] as const
export type IncidentPriority = (typeof PRIORITIES)[number]

export type IncidentStatus = 'PENDIENTE' | 'ASIGNADA' | 'EN_PROCESO' | 'RESUELTA'

export interface ReportSummary {
  total: number
  byStatus: Record<IncidentStatus, number>
  byCategory: Record<IncidentCategory, number>
  byPriority: Record<IncidentPriority, number>
  averageResolutionHours: number | null
}

export interface HistoryEntry {
  id: string
  status: IncidentStatus
  comment: string | null
  author: { id: string; name: string }
  createdAt: string
}

export interface IncidentInput {
  description: string
  category: IncidentCategory
  priority: IncidentPriority
}

export interface Incident extends IncidentInput {
  id: string
  status: IncidentStatus
  requester: { id: string; name: string }
  assignee: { id: string; name: string } | null
  createdAt: string
}
