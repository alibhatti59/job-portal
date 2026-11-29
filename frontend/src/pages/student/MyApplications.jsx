import { Link } from 'react-router-dom'
import ErrorBanner from '../../components/ErrorBanner'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import useApi from '../../hooks/useApi'

export default function MyApplications() {
  const { user } = useAuth()
  const { data, error, loading, waking } = useApi('/applications/mine')

  if (loading) return <Spinner waking={waking} />

  const date = (d) => new Date(d).toLocaleDateString()

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold">My applications</h1>
        <Link to={`/profile/${user.id}`} className="btn-outline">View my Proof Profile</Link>
      </div>
      <ErrorBanner message={error} />
      {data?.length === 0 && (
        <div className="card text-center text-stone-600">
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
              <StatusBadge status={a.status} />
            </div>
            <p className="mt-2 text-xs text-stone-500">
              Seen by the company as <span className="font-mono">#{a.alias}</span>
            </p>
            {a.feedback && (
              <div className="mt-3 rounded-lg bg-stone-50 p-3 text-sm">
                <p className="mb-1 font-medium text-stone-700">Feedback from the company</p>
                <p className="whitespace-pre-line text-stone-700">{a.feedback}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
