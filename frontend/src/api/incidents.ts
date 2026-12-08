import { request } from './client'
import type { Incident, IncidentInput } from './types'

export const incidentsApi = (token: string) => ({
  list: () => request<Incident[]>('/incidents', { token }),
  create: (input: IncidentInput) => request<Incident>('/incidents', { method: 'POST', body: input, token }),
})
