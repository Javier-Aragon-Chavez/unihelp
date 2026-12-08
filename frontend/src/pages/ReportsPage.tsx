import { useEffect, useState } from 'react'
import { ApiError, request } from '../api/client'
import type { ReportSummary } from '../api/types'
import { useAuth } from '../auth/context'
import { label } from '../labels'

function CountTable({ title, counts }: { title: string; counts: Record<string, number> }) {
  const max = Math.max(1, ...Object.values(counts))

  return (
    <section className="card">
      <h2>{title}</h2>
      <table>
        <tbody>
          {Object.entries(counts).map(([name, total]) => (
            <tr key={name}>
              <th scope="row">{label(name)}</th>
              <td className="bar-cell"><div className="bar" style={{ width: `${(total / max) * 100}%` }} /></td>
              <td>{total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export function ReportsPage() {
  const { session, logout } = useAuth()
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    request<ReportSummary>('/reports/summary', { token: session?.token })
      .then(setSummary)
      .catch((cause: unknown) => {
        if (cause instanceof ApiError && cause.status === 401) return logout()
        setError(cause instanceof Error ? cause.message : 'Error inesperado')
      })
    // logout cambia en cada render; solo se recarga si cambia la sesión
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token])

  return (
    <main>
      <h1>Indicadores</h1>
      {error && <p role="alert">{error}</p>}
      {summary && (
        <>
          <div className="grid">
            <div className="card">Total de incidencias<p className="stat">{summary.total}</p></div>
            <div className="card">
              Tiempo promedio de resolución
              <p className="stat">
                {summary.averageResolutionHours === null
                  ? 'Sin datos'
                  : `${summary.averageResolutionHours.toFixed(1)} h`}
              </p>
            </div>
          </div>
          <div className="grid">
            <CountTable title="Por estado" counts={summary.byStatus} />
            <CountTable title="Por categoría" counts={summary.byCategory} />
            <CountTable title="Por prioridad" counts={summary.byPriority} />
          </div>
        </>
      )}
    </main>
  )
}
