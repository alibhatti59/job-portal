import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ErrorBanner from '../components/ErrorBanner'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ role: 'student', name: '', email: '', password: '', company_name: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) return setError('Password must be at least 8 characters')
    if (form.role === 'company' && !form.company_name.trim()) return setError('Company name is required')
    setBusy(true)
    try {
      const body = { name: form.name, email: form.email.trim(), password: form.password, role: form.role }
      if (form.role === 'company') body.company_name = form.company_name
      const user = await register(body)
      navigate(user.role === 'company' ? '/company/post' : '/jobs')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="mb-6 text-3xl font-bold">Create your account</h1>
      <form onSubmit={submit} className="card space-y-4">
        <ErrorBanner message={error} />
        <div className="grid grid-cols-2 gap-2">
          {['student', 'company'].map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setForm({ ...form, role: r })}
              className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize ${form.role === r ? 'border-brand bg-brand-soft text-brand' : 'border-stone-300 bg-white'}`}
            >
              I am a {r}
            </button>
          ))}
        </div>
        <div>
          <label className="label" htmlFor="name">Your name</label>
          <input id="name" required minLength={2} className="input" value={form.name} onChange={set('name')} autoComplete="name" />
        </div>
        {form.role === 'company' && (
          <div>
            <label className="label" htmlFor="company">Company name</label>
            <input id="company" required className="input" value={form.company_name} onChange={set('company_name')} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required className="input" value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required minLength={8} maxLength={72} className="input" value={form.password} onChange={set('password')} autoComplete="new-password" />
          <p className="mt-1 text-xs text-stone-500">At least 8 characters.</p>
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
      </form>
      <p className="mt-4 text-center text-sm text-stone-600">
        Already registered? <Link to="/login" className="font-medium text-brand underline">Log in</Link>
      </p>
    </div>
  )
}
