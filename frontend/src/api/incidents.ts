import { request } from './client'
import type { HistoryEntry, Incident, IncidentInput, IncidentStatus } from './types'

export const incidentsApi = (token: string) => ({
  list: () => request<Incident[]>('/incidents', { token }),
  create: (input: IncidentInput) => request<Incident>('/incidents', { method: 'POST', body: input, token }),
  assign: (id: string, assigneeId: string) =>
    request<Incident>(`/incidents/${id}/assign`, { method: 'PATCH', body: { assigneeId }, token }),
  updateStatus: (id: string, status: IncidentStatus, comment?: string) =>
    request<Incident>(`/incidents/${id}/status`, { method: 'PATCH', body: { status, comment }, token }),
  history: (id: string) => request<HistoryEntry[]>(`/incidents/${id}/history`, { token }),
})
