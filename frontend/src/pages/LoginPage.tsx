import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/context'

export function LoginPage() {
  const { session, login } = useAuth()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    setSending(true)
    try {
      await login(String(form.get('email')), String(form.get('password')))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo iniciar sesión')
      setSending(false)
    }
  }

  return (
    <main className="narrow">
      <h1>UniHelp</h1>
      <form className="card" onSubmit={handleSubmit}>
        <label>Correo<input name="email" type="email" required autoComplete="username" /></label>
        <label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p role="alert">{error}</p>}
        <button disabled={sending}>{sending ? 'Entrando…' : 'Iniciar sesión'}</button>
      </form>
      <p><Link to="/registro">Crear una cuenta</Link></p>
    </main>
  )
}
