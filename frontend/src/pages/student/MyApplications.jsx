import { Link } from 'react-router-dom'
import ErrorBanner from '../../components/ErrorBanner'
import ScoreBars from '../../components/ScoreBars'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import useApi from '../../hooks/useApi'

const NOTE = {
  shortlisted: 'You were shortlisted. The company can now see your name and email.',
  hired: 'You were hired. Congratulations!',
  rejected: 'The company decided not to continue. Their feedback is below.',
  submitted: 'Waiting for the company to review your work.',
}

export default function MyApplications() {
  const { user } = useAuth()
  const { data, error, loading, waking } = useApi('/applications/mine')

  if (loading) return <Spinner waking={waking} />

  const date = (d) => new Date(d).toLocaleDateString()
  const count = (s) => data?.filter((a) => a.status === s).length ?? 0

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold">My applications</h1>
        <Link to={`/profile/${user.id}`} className="btn-outline">View my Proof Profile</Link>
      </div>

      {data?.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[['Submitted', count('submitted')], ['Shortlisted', count('shortlisted')], ['Hired', count('hired')], ['Rejected', count('rejected')]].map(([label, n]) => (
            <div key={label} className="card py-3 text-center">
              <p className="font-display text-2xl font-bold text-brand">{n}</p>
              <p className="text-xs text-stone-600">{label}</p>
            </div>
          ))}
        </div>
      )}

      <ErrorBanner message={error} />
      {data?.length === 0 && (
        <div className="card py-10 text-center text-stone-600">
          You have not applied yet. <Link to="/jobs" className="text-brand underline">Browse open tasks</Link>.
        </div>
      )}
      <div className="space-y-4">
        {data?.map((a) => (
          <div key={a.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Link to={`/jobs/${a.job_id}`} className="text-lg font-semibold hover:text-brand">{a.job_title}</Link>
                <p className="text-sm text-stone-600">{a.company} &middot; applied {date(a.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                {a.score != null && <span className="badge bg-amber-100 text-amber-800">Score {a.score.toFixed(2)} / 5</span>}
                <StatusBadge status={a.status} />
              </div>
            </div>
            <p className="mt-2 text-sm text-stone-600">{NOTE[a.status]}</p>
            <p className="mt-1 text-xs text-stone-500">
              Seen by the company as <span className="font-mono">#{a.alias}</span> until shortlisted
            </p>
            {a.feedback && (
              <div className="mt-3 rounded-lg bg-stone-50 p-3 text-sm">
                <p className="mb-1 font-medium text-stone-700">Feedback from the company</p>
                <p className="whitespace-pre-line text-stone-700">{a.feedback}</p>
              </div>
            )}
            {a.breakdown?.some((b) => b.value != null) && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">How your work was scored</p>
                <ScoreBars items={a.breakdown} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
