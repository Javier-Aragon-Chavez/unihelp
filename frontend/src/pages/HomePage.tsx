import { Link } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { sectionsFor } from '../sections'

export function HomePage() {
  const { session } = useAuth()
  if (!session) return null

  return (
    <main>
      <h1>Hola, {session.user.name}</h1>
      <div className="grid">
        {sectionsFor(session.user.role).map((section) => (
          <Link key={section.path} to={section.path} className="card">
            <h2>{section.title}</h2>
            <p>{section.description}</p>
          </Link>
        ))}
      </div>
    </main>
  )
}
