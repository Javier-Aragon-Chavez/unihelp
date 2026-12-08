import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/context'

export function RegisterPage() {
  const { session, register } = useAuth()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    setSending(true)
    try {
      await register({
        name: String(form.get('name')).trim(),
        email: String(form.get('email')),
        area: String(form.get('area')).trim(),
        password: String(form.get('password')),
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo crear la cuenta')
      setSending(false)
    }
  }

  return (
    <main className="narrow">
      <h1>Crear cuenta</h1>
      <form className="card" onSubmit={handleSubmit}>
        <label>Nombre<input name="name" required autoComplete="name" /></label>
        <label>Correo<input name="email" type="email" required autoComplete="username" /></label>
        <label>Área (opcional)<input name="area" /></label>
        <label>Contraseña<input name="password" type="password" minLength={6} required autoComplete="new-password" /></label>
        {error && <p role="alert">{error}</p>}
        <button disabled={sending}>{sending ? 'Creando…' : 'Registrarme'}</button>
      </form>
      <p><Link to="/login">Ya tengo cuenta</Link></p>
    </main>
  )
}
