import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, request } from '../api/client'
import type { ReportSummary } from '../api/types'
import { useAuth } from '../auth/context'

function CountTable({ title, counts }: { title: string; counts: Record<string, number> }) {
  return (
    <section>
      <h2>{title}</h2>
      <table>
        <tbody>
          {Object.entries(counts).map(([name, total]) => (
            <tr key={name}><th scope="row">{name}</th><td>{total}</td></tr>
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
      <p><Link to="/">← Inicio</Link></p>
      <h1>Indicadores</h1>
      {error && <p role="alert">{error}</p>}
      {summary && (
        <>
          <p>Total de incidencias: <strong>{summary.total}</strong></p>
          <p>
            Tiempo promedio de resolución:{' '}
            <strong>
              {summary.averageResolutionHours === null
                ? 'sin incidencias resueltas'
                : `${summary.averageResolutionHours.toFixed(1)} horas`}
            </strong>
          </p>
          <CountTable title="Por estado" counts={summary.byStatus} />
          <CountTable title="Por categoría" counts={summary.byCategory} />
          <CountTable title="Por prioridad" counts={summary.byPriority} />
        </>
      )}
    </main>
  )
}
