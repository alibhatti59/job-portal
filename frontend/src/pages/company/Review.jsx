import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import ErrorBanner from '../../components/ErrorBanner'
import ScoreBars from '../../components/ScoreBars'
import ScoreForm from '../../components/ScoreForm'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../context/ToastContext'
import useApi from '../../hooks/useApi'

// same order as the API: scored first (highest first), unscored last (oldest first)
const rank = (items) =>
  [...items].sort((a, b) =>
    (a.score == null) - (b.score == null) ||
    (b.score ?? 0) - (a.score ?? 0) ||
    new Date(a.created_at) - new Date(b.created_at))

function Candidate({ item, criteria, position, onChange }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [scoring, setScoring] = useState(false)
  const [rejecting, setRejecting] = useState(false)
  const [feedback, setFeedback] = useState('')

  const run = async (fn, success) => {
    setBusy(true)
    setError('')
    try {
      onChange(await fn())
      setScoring(false)
      setRejecting(false)
      toast.success(success)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const call = (path, method, body) => () => api(`/applications/${item.id}/${path}`, { method, body })
  const canScore = item.status === 'submitted' || item.status === 'shortlisted'
  const breakdown = criteria.map((c) => ({
    name: c.name, weight: c.weight, value: item.scores[c.name], comment: item.comments?.[c.name],
  }))

  const shortlist = () => {
    if (!window.confirm('Shortlisting reveals this candidate\'s name and email and cannot be undone. Continue?')) return
    run(call('shortlist', 'PATCH'), 'Shortlisted. Identity revealed.')
  }
  const reject = (e) => {
    e.preventDefault()
    if (feedback.trim().length < 10) return setError('Feedback must be at least 10 characters')
    run(call('reject', 'PATCH', { feedback }), 'Rejected. Feedback sent to the candidate.')
  }

  return (
    <article className="card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {position && <span className="font-display text-2xl font-bold text-amber-proof">#{position}</span>}
          <div>
            <h3 className="font-semibold">
              {item.identity_revealed ? item.student.name : <>Candidate <span className="font-mono">#{item.alias}</span></>}
            </h3>
            {item.identity_revealed && <p className="text-sm text-stone-600">{item.student.email}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {item.score != null
            ? <span className="badge bg-amber-100 text-amber-800">Score {item.score.toFixed(2)} / 5</span>
            : <span className="badge bg-stone-100 text-stone-600">Not fully scored</span>}
          <StatusBadge status={item.status} />
        </div>
      </div>

      <p className="whitespace-pre-line rounded-lg bg-stone-50 p-3 text-sm text-stone-800">{item.submission_text}</p>
      {!item.identity_revealed && item.redactions > 0 && (
        <p className="text-xs text-stone-500">
          &#128274; {item.redactions} identifying detail{item.redactions === 1 ? ' was' : 's were'} hidden automatically (names, emails, phone numbers or links).
        </p>
      )}
      {item.submission_url && (
        <a href={item.submission_url} target="_blank" rel="noreferrer noopener" className="inline-block text-sm text-brand underline">
          Open linked work
        </a>
      )}

      {!scoring && <ScoreBars items={breakdown} compact />}

      <ErrorBanner message={error} />

      {item.status === 'rejected' && item.feedback && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800"><strong>Feedback sent:</strong> {item.feedback}</p>
      )}

      {scoring && (
        <ScoreForm criteria={criteria} initial={item.scores} initialComments={item.comments} busy={busy}
          onSave={(scores) => run(call('score', 'POST', { scores }), 'Scores saved')} />
      )}

      {rejecting && (
        <form onSubmit={reject} className="space-y-2">
          <label className="label" htmlFor={`fb-${item.id}`}>Feedback for the candidate (required)</label>
          <textarea id={`fb-${item.id}`} rows={3} className="input" value={feedback} onChange={(e) => setFeedback(e.target.value)}
            placeholder="What was missing, and what could they improve?" />
          <div className="flex gap-2">
            <button className="btn-danger" disabled={busy}>{busy ? 'Sending...' : 'Reject with feedback'}</button>
            <button type="button" className="btn-outline" onClick={() => setRejecting(false)}>Cancel</button>
          </div>
        </form>
      )}

      {!scoring && !rejecting && (
        <div className="flex flex-wrap gap-2">
          {canScore && <button className="btn-outline" onClick={() => setScoring(true)}>{item.score == null ? 'Score' : 'Re-score'}</button>}
          {item.status === 'submitted' && (
            <button className="btn-primary" onClick={shortlist} disabled={busy || item.score == null}
              title={item.score == null ? 'Score every criterion first' : ''}>
              Shortlist
            </button>
          )}
          {item.status === 'shortlisted' && (
            <button className="btn-primary" disabled={busy} onClick={() => run(call('hire', 'PATCH'), 'Marked as hired')}>Hire</button>
          )}
          {(item.status === 'submitted' || item.status === 'shortlisted') && (
            <button className="btn-outline text-red-700" onClick={() => setRejecting(true)}>Reject</button>
          )}
        </div>
      )}
    </article>
  )
}

export default function Review() {
  const { id } = useParams()
  const { data, error, loading, waking } = useApi(`/jobs/${id}/applications`)
  const [items, setItems] = useState([])

  useEffect(() => { if (data) setItems(rank(data.applications)) }, [data])

  const replace = (updated) => setItems((prev) => rank(prev.map((i) => (i.id === updated.id ? updated : i))))

  if (loading) return <Spinner waking={waking} />
  if (error) return <div className="space-y-4 py-6"><ErrorBanner message={error} /><Link to="/company/jobs" className="text-brand underline">Back to my jobs</Link></div>

  const count = (fn) => items.filter(fn).length
  const summary = [
    ['Submissions', items.length],
    ['Scored', count((i) => i.score != null)],
    ['Shortlisted', count((i) => i.status === 'shortlisted' || i.status === 'hired')],
    ['Rejected', count((i) => i.status === 'rejected')],
  ]

  let position = 0
  return (
    <div className="space-y-6 py-4">
      <Link to="/company/jobs" className="text-sm text-brand underline">&larr; My jobs</Link>
      <div>
        <h1 className="text-3xl font-bold">{data.title}</h1>
        <p className="mt-1 text-stone-600">
          Blind review: names and contact details stay hidden until you shortlist. Candidates are ranked by weighted score.
        </p>
        <p className="mt-2 text-xs text-stone-500">
          Rubric: {data.criteria.map((c) => `${c.name} (x${c.weight})`).join(', ')}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {summary.map(([label, n]) => (
          <div key={label} className="card py-3 text-center">
            <p className="font-display text-2xl font-bold text-brand">{n}</p>
            <p className="text-xs text-stone-600">{label}</p>
          </div>
        ))}
      </div>

      {items.length === 0 && <div className="card py-10 text-center text-stone-600">No submissions yet.</div>}
      <div className="space-y-4">
        {items.map((item) => (
          <Candidate key={item.id} item={item} criteria={data.criteria}
            position={item.score != null ? ++position : null} onChange={replace} />
        ))}
      </div>
    </div>
  )
}
