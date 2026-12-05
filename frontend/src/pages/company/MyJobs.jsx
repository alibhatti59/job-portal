import { Link, useLocation } from 'react-router-dom'
import { api } from '../../api/client'
import Avatar from '../../components/Avatar'
import ErrorBanner from '../../components/ErrorBanner'
import ResponseBadge from '../../components/ResponseBadge'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import useApi from '../../hooks/useApi'
import { timeAgo } from '../../lib/format'

export default function MyJobs() {
  const { user } = useAuth()
  const toast = useToast()
  const { state } = useLocation()
  const { data, error, loading, waking, reload } = useApi('/jobs/mine')

  const close = async (id) => {
    if (!window.confirm('Close this job? Candidates will no longer be able to apply.')) return
    try {
      await api(`/jobs/${id}/close`, { method: 'PATCH' })
      toast.success('Job closed')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <Spinner waking={waking} />

  const applicants = data?.reduce((n, j) => n + j.applicant_count, 0) ?? 0
  const live = data?.filter((j) => j.status === 'open').length ?? 0
  const first = data?.[0]

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">My jobs</h1>
          <p className="text-sm text-stone-600">Signed in as {user?.name}</p>
        </div>
        <Link to="/company/post" className="btn-primary">Post a job</Link>
      </div>

      {state?.posted && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          Job submitted. It will go live once an admin approves it.
        </p>
      )}

      {data?.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card py-3 text-center"><p className="font-display text-2xl font-bold text-brand">{data.length}</p><p className="text-xs text-stone-600">Jobs posted</p></div>
          <div className="card py-3 text-center"><p className="font-display text-2xl font-bold text-brand">{live}</p><p className="text-xs text-stone-600">Live now</p></div>
          <div className="card py-3 text-center"><p className="font-display text-2xl font-bold text-brand">{applicants}</p><p className="text-xs text-stone-600">Applicants</p></div>
          <div className="card flex flex-col items-center justify-center gap-1 py-3 text-center">
            <ResponseBadge rate={first?.response_rate} days={first?.avg_response_days} />
            <p className="text-xs text-stone-600">Your reply rate</p>
          </div>
        </div>
      )}

      <ErrorBanner message={error} />
      {data?.length === 0 && <div className="card py-10 text-center text-stone-600">You have not posted any jobs yet.</div>}
      <div className="space-y-4">
        {data?.map((job) => (
          <div key={job.id} className="card">
            <div className="flex gap-4">
              <Avatar name={job.company_name} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold">{job.title}</h2>
                    <p className="text-sm text-stone-600">
                      <span className="capitalize">{job.job_type}</span> &middot; {job.location} &middot; posted {timeAgo(job.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={job.status} />
                </div>
                <p className="mt-1 text-sm text-stone-600">{job.applicant_count} applicant{job.applicant_count === 1 ? '' : 's'}</p>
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
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
