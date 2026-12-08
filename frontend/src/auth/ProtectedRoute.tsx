import { Navigate, Outlet } from 'react-router-dom'
import type { Role } from '../api/types'
import { useAuth } from './context'

// Control solo de interfaz: la autorización real la aplica el backend
export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { session } = useAuth()
  if (!session) return <Navigate to="/login" replace />
  if (roles && !roles.includes(session.user.role)) return <Navigate to="/" replace />
  return <Outlet />
}
