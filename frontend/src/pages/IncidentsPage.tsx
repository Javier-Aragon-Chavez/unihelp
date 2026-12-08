import { useState } from 'react'
import type { HistoryEntry } from '../api/types'
import { Badge } from '../Badge'
import { label } from '../labels'
import { IncidentActions } from './IncidentActions'
import { IncidentForm } from './IncidentForm'
import { IncidentHistory } from './IncidentHistory'
import { useIncidents } from './useIncidents'

export function IncidentsPage() {
  const { incidents, error, create, mutate, loadHistory, technicians, canAssign, userId } = useIncidents()
  const [history, setHistory] = useState<HistoryEntry[] | null>(null)

  function change(action: Parameters<typeof mutate>[0]) {
    setHistory(null) // el historial abierto quedaría desactualizado
    void mutate(action)
  }

  return (
    <main>
      <h1>Incidencias</h1>
      {error && <p role="alert">{error}</p>}
      {incidents.length === 0 && <p>No hay incidencias para mostrar.</p>}
      <div className="card scroll">
      <table>
        <thead>
          <tr><th>Descripción</th><th>Categoría</th><th>Prioridad</th><th>Estado</th><th>Solicitante</th><th>Responsable</th><th>Fecha</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident.id}>
              <td>{incident.description}</td>
              <td>{label(incident.category)}</td>
              <td><Badge value={incident.priority} /></td>
              <td><Badge value={incident.status} /></td>
              <td>{incident.requester.name}</td>
              <td>{incident.assignee?.name ?? 'Sin asignar'}</td>
              <td>{new Date(incident.createdAt).toLocaleDateString()}</td>
              <td>
                <IncidentActions
                  incident={incident}
                  technicians={technicians}
                  canAssign={canAssign}
                  isAssignee={incident.assignee?.id === userId}
                  onAssign={(assigneeId) => change((api) => api.assign(incident.id, assigneeId))}
                  onAdvance={(status, comment) => change((api) => api.updateStatus(incident.id, status, comment))}
                  onShowHistory={() => void loadHistory(incident.id).then(setHistory)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {history && <IncidentHistory entries={history} onClose={() => setHistory(null)} />}
      <IncidentForm onSubmit={create} />
    </main>
  )
}
