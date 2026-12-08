import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { Layout } from './Layout'
import { HomePage } from './pages/HomePage'
import { IncidentsPage } from './pages/IncidentsPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ReportsPage } from './pages/ReportsPage'
import { UsersPage } from './pages/UsersPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route element={<Layout />}>
            <Route element={<ProtectedRoute />}>
              <Route path="/incidencias" element={<IncidentsPage />} />
              <Route path="/" element={<HomePage />} />
            </Route>
            <Route element={<ProtectedRoute roles={['COORDINADOR', 'ADMINISTRADOR']} />}>
              <Route path="/indicadores" element={<ReportsPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={['ADMINISTRADOR']} />}>
              <Route path="/usuarios" element={<UsersPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
