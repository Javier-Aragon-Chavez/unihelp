import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from './auth/context'
import { label } from './labels'
import { sectionsFor } from './sections'

export function Layout() {
  const { session, logout } = useAuth()

  return (
    <>
      {session && (
        <header className="topbar">
          <NavLink to="/" className="brand">UniHelp</NavLink>
          <nav>
            {sectionsFor(session.user.role).map((section) => (
              <NavLink key={section.path} to={section.path}>{section.title}</NavLink>
            ))}
          </nav>
          <span>{session.user.name} · {label(session.user.role)}</span>
          <button className="secondary" onClick={logout}>Cerrar sesión</button>
        </header>
      )}
      <Outlet />
    </>
  )
}
