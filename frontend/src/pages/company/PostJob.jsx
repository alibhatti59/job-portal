import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import ErrorBanner from '../../components/ErrorBanner'
import RubricBuilder from '../../components/RubricBuilder'

const TYPES = ['internship', 'full-time', 'part-time', 'contract', 'gig']

function validate(f) {
  if (f.title.trim().length < 5) return 'Title must be at least 5 characters'
  if (f.description.trim().length < 20) return 'Description must be at least 20 characters'
  if (f.task_brief.trim().length < 30) return 'The task brief must be at least 30 characters'
  const names = f.criteria.map((c) => c.name.trim().toLowerCase())
  if (names.some((n) => n.length < 2)) return 'Every rubric criterion needs a name (2+ characters)'
  if (new Set(names).size !== names.length) return 'Rubric criteria names must be unique'
  return ''
}

export default function PostJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', job_type: 'internship', location: 'Remote', task_brief: '',
    criteria: [{ name: '', weight: 3 }, { name: '', weight: 2 }],
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const problem = validate(form)
    if (problem) return setError(problem)
    setError('')
    setBusy(true)
    try {
      await api('/jobs', {
        method: 'POST',
        body: { ...form, criteria: form.criteria.map((c) => ({ name: c.name.trim(), weight: c.weight })) },
      })
      navigate('/company/jobs', { state: { posted: true } })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl py-4">
      <h1 className="mb-1 text-3xl font-bold">Post a job</h1>
      <p className="mb-6 text-stone-600">Describe the role, set a small real task, and define how you will score it.</p>
      <form onSubmit={submit} className="card space-y-5">
        <ErrorBanner message={error} />
        <div>
          <label className="label" htmlFor="title">Job title</label>
          <input id="title" className="input" maxLength={200} value={form.title} onChange={set('title')} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="type">Type</label>
            <select id="type" className="input" value={form.job_type} onChange={set('job_type')}>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="loc">Location</label>
            <input id="loc" className="input" maxLength={100} value={form.location} onChange={set('location')} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="desc">About the role</label>
          <textarea id="desc" rows={4} className="input" value={form.description} onChange={set('description')} />
        </div>
        <div>
          <label className="label" htmlFor="task">The task (what candidates must do)</label>
          <textarea id="task" rows={5} className="input" value={form.task_brief} onChange={set('task_brief')}
            placeholder="e.g. Write a 150-word product description for our water bottle." />
        </div>
        <RubricBuilder value={form.criteria} onChange={(criteria) => setForm({ ...form, criteria })} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Posting...' : 'Submit for approval'}</button>
        <p className="text-center text-xs text-stone-500">An admin approves every listing before it goes live.</p>
      </form>
    </div>
  )
}
