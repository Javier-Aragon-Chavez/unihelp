import { Link } from 'react-router-dom'
import { useAuth } from '../auth/context'

export function HomePage() {
  const { session, logout } = useAuth()
  if (!session) return null

  return (
    <main>
      <h1>Hola, {session.user.name}</h1>
      <p>Rol: {session.user.role}</p>
      <p><Link to="/incidencias">Incidencias</Link></p>
      {['COORDINADOR', 'ADMINISTRADOR'].includes(session.user.role) && (
        <p><Link to="/indicadores">Indicadores y reportes</Link></p>
      )}
      {session.user.role === 'ADMINISTRADOR' && <p><Link to="/usuarios">Gestionar usuarios</Link></p>}
      <button onClick={logout}>Cerrar sesión</button>
    </main>
  )
}
