import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import Avatar from '../components/Avatar'
import ErrorBanner from '../components/ErrorBanner'
import ResponseBadge from '../components/ResponseBadge'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import useApi from '../hooks/useApi'

function ApplyForm({ jobId }) {
  const toast = useToast()
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (text.trim().length < 30) return setError('Describe your work in at least 30 characters')
    setBusy(true)
    try {
      const body = { submission_text: text }
      if (url.trim()) body.submission_url = url.trim()
      setDone(await api(`/jobs/${jobId}/apply`, { method: 'POST', body }))
      toast.success('Work submitted')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="card border-brand bg-brand-soft">
        <h3 className="text-lg font-semibold text-brand">Submitted!</h3>
        <p className="mt-1 text-sm">
          The company will see you as <strong className="font-mono">Candidate #{done.alias}</strong>. Your name stays hidden until you are shortlisted.
        </p>
        <Link to="/my-applications" className="btn-primary mt-4">Track my applications</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <h3 className="text-lg font-semibold">Submit your work</h3>
      <ErrorBanner message={error} />
      <div>
        <label className="label" htmlFor="work">Your answer</label>
        <textarea id="work" rows={8} maxLength={10000} className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your solution or explain what you built" />
        <p className="mt-1 text-xs text-stone-500">{text.length}/10000. Reviewers cannot see your name, email, phone number or links: we hide them automatically. Put a link to your work in the field below.</p>
      </div>
      <div>
        <label className="label" htmlFor="url">Link to your work (optional)</label>
        <input id="url" type="url" className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://github.com/..." />
      </div>
      <button className="btn-primary" disabled={busy}>{busy ? 'Submitting...' : 'Submit work'}</button>
    </form>
  )
}

export default function JobDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: job, error, loading, waking } = useApi(`/jobs/${id}`)

  if (loading) return <Spinner waking={waking} />
  if (error) return <div className="space-y-4 py-6"><ErrorBanner message={error} /><Link to="/jobs" className="text-brand underline">Back to jobs</Link></div>

  return (
    <div className="space-y-6 py-4">
      <Link to="/jobs" className="text-sm text-brand underline">&larr; All jobs</Link>
      <div className="flex gap-4">
        <Avatar name={job.company_name} size="h-14 w-14 text-lg" />
        <div>
          <h1 className="text-3xl font-bold">{job.title}</h1>
          <p className="mt-1 text-stone-600">
            {job.company_name} &middot; {job.location} &middot; <span className="capitalize">{job.job_type}</span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-500">
            <ResponseBadge rate={job.response_rate} days={job.avg_response_days} />
            <span>{job.applicant_count} applicant{job.applicant_count === 1 ? '' : 's'} so far</span>
          </div>
        </div>
      </div>

      <section className="card">
        <h2 className="mb-2 text-lg font-semibold">About the role</h2>
        <p className="whitespace-pre-line text-sm text-stone-700">{job.description}</p>
      </section>

      <section className="card border-amber-proof/60">
        <h2 className="mb-2 text-lg font-semibold">The task</h2>
        <p className="whitespace-pre-line text-sm text-stone-700">{job.task_brief}</p>
      </section>

      <section className="card">
        <h2 className="mb-1 text-lg font-semibold">How you will be scored</h2>
        <p className="mb-3 text-sm text-stone-600">Each criterion is scored 1 to 5 and weighted.</p>
        <ul className="space-y-2">
          {job.criteria.map((c) => (
            <li key={c.id} className="flex items-center justify-between text-sm">
              <span>{c.name}</span>
              <span className="badge bg-stone-100 text-stone-700">weight {c.weight}</span>
            </li>
          ))}
        </ul>
      </section>

      {!user && (
        <div className="card text-center">
          <p className="mb-3 text-stone-700">Log in as a student to submit your work.</p>
          <div className="flex justify-center gap-3">
            <Link to="/login" className="btn-primary">Log in</Link>
            <Link to="/register" className="btn-outline">Register</Link>
          </div>
        </div>
      )}
      {user?.role === 'student' && <ApplyForm jobId={job.id} />}
      {user && user.role !== 'student' && (
        <p className="card text-sm text-stone-600">Only student accounts can apply.</p>
      )}
    </div>
  )
}
