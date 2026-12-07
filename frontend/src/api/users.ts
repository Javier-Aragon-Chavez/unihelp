import { request } from './client'
import type { User, UserInput } from './types'

export const usersApi = (token: string) => ({
  list: () => request<User[]>('/users', { token }),
  create: (input: UserInput) => request<User>('/users', { method: 'POST', body: input, token }),
  update: (id: string, input: Partial<UserInput> & { isActive?: boolean }) =>
    request<User>(`/users/${id}`, { method: 'PATCH', body: input, token }),
  deactivate: (id: string) => request<void>(`/users/${id}`, { method: 'DELETE', token }),
})
