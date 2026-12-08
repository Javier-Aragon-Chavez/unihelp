import { useState } from 'react'
import type { User, UserInput } from '../api/types'
import { label } from '../labels'
import { UserForm } from './UserForm'
import { useUsers } from './useUsers'

export function UsersPage() {
  const { users, error, mutate, currentUserId } = useUsers()
  const [editing, setEditing] = useState<User | null>(null)

  async function save(input: UserInput) {
    const saved = await mutate((api) => (editing ? api.update(editing.id, input) : api.create(input)))
    if (saved) setEditing(null)
    return saved
  }

  function toggleActive(user: User) {
    if (user.isActive && !window.confirm(`¿Desactivar a ${user.name}?`)) return
    void mutate((api) => (user.isActive ? api.deactivate(user.id) : api.update(user.id, { isActive: true })))
  }

  return (
    <main>
      <h1>Usuarios</h1>
      {error && <p role="alert">{error}</p>}
      <div className="card scroll">
      <table>
        <thead>
          <tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{label(user.role)}</td>
              <td>{user.isActive ? 'Activo' : 'Inactivo'}</td>
              <td>
                <button onClick={() => setEditing(user)}>Editar</button>
                {user.id !== currentUserId && (
                  <button onClick={() => toggleActive(user)}>{user.isActive ? 'Desactivar' : 'Activar'}</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <UserForm key={editing?.id ?? 'new'} user={editing} onSubmit={save} onCancel={() => setEditing(null)} />
    </main>
  )
}
