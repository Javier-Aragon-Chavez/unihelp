import type { Incident, IncidentStatus, User } from '../api/types'

const NEXT_STEP: Partial<Record<IncidentStatus, { status: IncidentStatus; label: string }>> = {
  ASIGNADA: { status: 'EN_PROCESO', label: 'Iniciar atención' },
  EN_PROCESO: { status: 'RESUELTA', label: 'Marcar resuelta' },
}

interface Props {
  incident: Incident
  technicians: User[]
  canAssign: boolean
  isAssignee: boolean
  onAssign: (assigneeId: string) => void
  onAdvance: (status: IncidentStatus, comment?: string) => void
  onShowHistory: () => void
}

export function IncidentActions(props: Props) {
  const { incident, technicians, canAssign, isAssignee, onAssign, onAdvance, onShowHistory } = props
  const next = isAssignee ? NEXT_STEP[incident.status] : undefined

  function advance() {
    if (!next) return
    const comment = window.prompt('Comentario (opcional)')
    // null significa que se canceló el diálogo
    if (comment === null) return
    onAdvance(next.status, comment.trim() || undefined)
  }

  return (
    <>
      {canAssign && incident.status !== 'RESUELTA' && (
        <select
          aria-label="Asignar responsable"
          value={incident.assignee?.id ?? ''}
          onChange={(event) => onAssign(event.target.value)}
        >
          <option value="" disabled>Asignar…</option>
          {technicians.map((technician) => (
            <option key={technician.id} value={technician.id}>{technician.name}</option>
          ))}
        </select>
      )}
      {next && <button onClick={advance}>{next.label}</button>}
      <button onClick={onShowHistory}>Historial</button>
    </>
  )
}
