import { Link } from 'react-router-dom'
import { IncidentForm } from './IncidentForm'
import { useIncidents } from './useIncidents'

export function IncidentsPage() {
  const { incidents, error, create } = useIncidents()

  return (
    <main>
      <p><Link to="/">← Inicio</Link></p>
      <h1>Incidencias</h1>
      {error && <p role="alert">{error}</p>}
      <table>
        <thead>
          <tr><th>Descripción</th><th>Categoría</th><th>Prioridad</th><th>Estado</th><th>Solicitante</th><th>Fecha</th></tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident.id}>
              <td>{incident.description}</td>
              <td>{incident.category}</td>
              <td>{incident.priority}</td>
              <td>{incident.status}</td>
              <td>{incident.requester.name}</td>
              <td>{new Date(incident.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <IncidentForm onSubmit={create} />
    </main>
  )
}
