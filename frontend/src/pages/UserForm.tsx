import type { FormEvent } from 'react'
import { ROLES, type Role, type User, type UserInput } from '../api/types'
import { label } from '../labels'

interface Props {
  user: User | null
  onSubmit: (input: UserInput) => Promise<boolean>
  onCancel: () => void
}

export function UserForm({ user, onSubmit, onCancel }: Props) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    const password = String(form.get('password'))
    const saved = await onSubmit({
      name: String(form.get('name')).trim(),
      email: String(form.get('email')),
      area: String(form.get('area')).trim(),
      role: String(form.get('role')) as Role,
      // Al editar, una contraseña vacía conserva la actual
      ...(password && { password }),
    })
    if (saved) element.reset()
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{user ? `Editar a ${user.name}` : 'Nuevo usuario'}</h2>
      <label>Nombre<input name="name" required defaultValue={user?.name} /></label>
      <label>Correo<input name="email" type="email" required defaultValue={user?.email} /></label>
      <label>Área<input name="area" defaultValue={user?.area ?? ''} /></label>
      <label>
        Rol
        <select name="role" defaultValue={user?.role ?? 'SOLICITANTE'}>
          {ROLES.map((role) => <option key={role} value={role}>{label(role)}</option>)}
        </select>
      </label>
      <label>
        Contraseña{user && ' (opcional)'}
        <input name="password" type="password" minLength={6} required={!user} autoComplete="new-password" />
      </label>
      <button>Guardar</button>
      {user && <button type="button" onClick={onCancel}>Cancelar</button>}
    </form>
  )
}
