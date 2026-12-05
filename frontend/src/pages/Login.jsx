import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ErrorBanner from '../components/ErrorBanner'
import { useAuth } from '../context/AuthContext'

const SHOW_DEMO = import.meta.env.VITE_DEMO_LOGIN !== 'false'
const DEMO_PASSWORD = 'Demo12345!'
const HOME = { student: '/jobs', company: '/company/jobs', admin: '/admin' }

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e, creds = form) => {
    e?.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await login(creds.email.trim(), creds.password)
      navigate(HOME[user.role] || '/')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="mb-6 text-3xl font-bold">Log in</h1>
      <form onSubmit={(e) => submit(e)} className="card space-y-4">
        <ErrorBanner message={error} />
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required className="input" value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required className="input" value={form.password} onChange={set('password')} autoComplete="current-password" />
        </div>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Logging in... (the server may be waking up)' : 'Log in'}
        </button>
      </form>
      {SHOW_DEMO && (
        <div className="card mt-4 space-y-3">
          <p className="text-sm font-medium">Just looking? Try a demo account</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-outline" disabled={busy}
              onClick={() => submit(null, { email: 'student1@demo.com', password: DEMO_PASSWORD })}>
              Demo student
            </button>
            <button type="button" className="btn-outline" disabled={busy}
              onClick={() => submit(null, { email: 'company@demo.com', password: DEMO_PASSWORD })}>
              Demo company
            </button>
          </div>
          <p className="text-xs text-stone-500">Sample data only. Anyone can use these accounts.</p>
        </div>
      )}
      <p className="mt-4 text-center text-sm text-stone-600">
        New here? <Link to="/register" className="font-medium text-brand underline">Create an account</Link>
      </p>
    </div>
  )
}
