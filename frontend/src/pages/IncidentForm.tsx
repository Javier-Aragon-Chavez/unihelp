import type { FormEvent } from 'react'
import {
  CATEGORIES,
  PRIORITIES,
  type IncidentCategory,
  type IncidentInput,
  type IncidentPriority,
} from '../api/types'
import { label } from '../labels'

export function IncidentForm({ onSubmit }: { onSubmit: (input: IncidentInput) => Promise<boolean> }) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    const saved = await onSubmit({
      description: String(form.get('description')).trim(),
      category: String(form.get('category')) as IncidentCategory,
      priority: String(form.get('priority')) as IncidentPriority,
    })
    if (saved) element.reset()
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Nueva incidencia</h2>
      <label>Descripción<textarea name="description" required minLength={10} maxLength={2000} rows={4} /></label>
      <label>
        Categoría
        <select name="category">
          {CATEGORIES.map((category) => <option key={category} value={category}>{label(category)}</option>)}
        </select>
      </label>
      <label>
        Prioridad
        <select name="priority" defaultValue="MEDIA">
          {PRIORITIES.map((priority) => <option key={priority} value={priority}>{label(priority)}</option>)}
        </select>
      </label>
      <button>Registrar</button>
    </form>
  )
}
