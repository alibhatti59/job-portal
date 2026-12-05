import { useState } from 'react'
import { api } from '../../api/client'
import ErrorBanner from '../../components/ErrorBanner'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../context/ToastContext'
import useApi from '../../hooks/useApi'

const STAT_LABELS = [
  ['users', 'Users'], ['students', 'Students'], ['companies', 'Companies'],
  ['jobs_open', 'Open jobs'], ['jobs_pending', 'Awaiting approval'], ['applications', 'Applications'],
]

export default function Dashboard() {
  const stats = useApi('/admin/stats')
  const pending = useApi('/admin/jobs/pending')
  const users = useApi('/admin/users')
  const toast = useToast()
  const [error, setError] = useState('')

  const act = async (fn, success) => {
    setError('')
    try {
      await fn()
      toast.success(success)
      stats.reload(); pending.reload(); users.reload()
    } catch (err) {
      setError(err.message)
    }
  }

  const setJob = (id, status) => act(() => api(`/admin/jobs/${id}/status`, { method: 'PATCH', body: { status } }), status === 'open' ? 'Job approved' : 'Job rejected')
  const setActive = (id, active) => act(() => api(`/admin/users/${id}/active?active=${active}`, { method: 'PATCH' }), active ? 'User activated' : 'User deactivated')

  if (stats.loading && !stats.data) return <Spinner waking={stats.waking} />

  return (
    <div className="space-y-8 py-4">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <ErrorBanner message={error || stats.error || pending.error || users.error} />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {STAT_LABELS.map(([key, label]) => (
          <div key={key} className="card">
            <p className="font-display text-3xl font-bold text-brand">{stats.data?.[key] ?? '-'}</p>
            <p className="text-sm text-stone-600">{label}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Jobs awaiting approval</h2>
        {pending.data?.length === 0 && <div className="card text-center text-stone-600">Nothing to review.</div>}
        <div className="space-y-4">
          {pending.data?.map((job) => (
            <div key={job.id} className="card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">{job.title}</h3>
                  <p className="text-sm text-stone-600">{job.company_name} &middot; <span className="capitalize">{job.job_type}</span> &middot; {job.location}</p>
                </div>
                <StatusBadge status={job.status} />
              </div>
              <p className="line-clamp-3 text-sm text-stone-700">{job.description}</p>
              <p className="text-sm text-stone-700"><strong>Task:</strong> {job.task_brief}</p>
              <p className="text-xs text-stone-500">Rubric: {job.criteria.map((c) => `${c.name} (x${c.weight})`).join(', ')}</p>
              <div className="flex gap-2">
                <button className="btn-primary" onClick={() => setJob(job.id, 'open')}>Approve</button>
                <button className="btn-outline text-red-700" onClick={() => setJob(job.id, 'closed')}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Users</h2>
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-stone-200 text-stone-500">
              <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {users.data?.map((u) => (
                <tr key={u.id} className="border-b border-stone-100 last:border-0">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 capitalize">{u.role}</td>
                  <td className="p-3 text-right">
                    {u.role !== 'admin' && (
                      <button className="btn-outline" onClick={() => setActive(u.id, !u.is_active)}>
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
