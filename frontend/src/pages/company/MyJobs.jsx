import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../../api/client'
import ErrorBanner from '../../components/ErrorBanner'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import useApi from '../../hooks/useApi'

export default function MyJobs() {
  const { state } = useLocation()
  const { data, error, loading, waking, reload } = useApi('/jobs/mine')
  const [actionError, setActionError] = useState('')

  const close = async (id) => {
    if (!window.confirm('Close this job? Candidates will no longer be able to apply.')) return
    setActionError('')
    try {
      await api(`/jobs/${id}/close`, { method: 'PATCH' })
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  if (loading) return <Spinner waking={waking} />

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold">My jobs</h1>
        <Link to="/company/post" className="btn-primary">Post a job</Link>
      </div>
      {state?.posted && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          Job submitted. It will go live once an admin approves it.
        </p>
      )}
      <ErrorBanner message={error || actionError} />
      {data?.length === 0 && <div className="card text-center text-stone-600">You have not posted any jobs yet.</div>}
      <div className="space-y-4">
        {data?.map((job) => (
          <div key={job.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">{job.title}</h2>
                <p className="text-sm text-stone-600">
                  <span className="capitalize">{job.job_type}</span> &middot; {job.location} &middot; posted {new Date(job.created_at).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={job.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={`/company/jobs/${job.id}/review`} className="btn-primary">Review applicants</Link>
              {job.status === 'open' && (
                <>
                  <Link to={`/jobs/${job.id}`} className="btn-outline">View listing</Link>
                  <button className="btn-outline" onClick={() => close(job.id)}>Close job</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
