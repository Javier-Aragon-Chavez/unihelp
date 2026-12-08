import type { HistoryEntry } from '../api/types'

export function IncidentHistory({ entries, onClose }: { entries: HistoryEntry[]; onClose: () => void }) {
  return (
    <section>
      <h2>Historial de atención</h2>
      <ol>
        {entries.map((entry) => (
          <li key={entry.id}>
            {new Date(entry.createdAt).toLocaleString()}: <strong>{entry.status}</strong> por {entry.author.name}
            {entry.comment && `. ${entry.comment}`}
          </li>
        ))}
      </ol>
      <button onClick={onClose}>Cerrar historial</button>
    </section>
  )
}
