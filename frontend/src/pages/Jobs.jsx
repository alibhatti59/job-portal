import { useEffect, useState } from 'react'
import ErrorBanner from '../components/ErrorBanner'
import JobCard from '../components/JobCard'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import useApi from '../hooks/useApi'

const TYPES = ['internship', 'full-time', 'part-time', 'contract', 'gig']

export default function Jobs() {
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [jobType, setJobType] = useState('')
  const [location, setLocation] = useState('')
  const [debouncedLoc, setDebouncedLoc] = useState('')
  const [page, setPage] = useState(1)

  // wait for the user to stop typing before calling the API
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(q); setDebouncedLoc(location); setPage(1) }, 350)
    return () => clearTimeout(t)
  }, [q, location])

  const params = new URLSearchParams({ page, page_size: 10 })
  if (debouncedQ.trim()) params.set('q', debouncedQ.trim())
  if (jobType) params.set('job_type', jobType)
  if (debouncedLoc.trim()) params.set('location', debouncedLoc.trim())

  const { data, error, loading, waking } = useApi(`/jobs?${params}`)

  return (
    <div className="space-y-6 py-4">
      <div>
        <h1 className="text-3xl font-bold">Open tasks</h1>
        <p className="text-stone-600">Pick a job, do the task, and let your work speak.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <input className="input" placeholder="Search title or description" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <select className="input" value={jobType} onChange={(e) => { setJobType(e.target.value); setPage(1) }} aria-label="Job type">
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
        </select>
        <input className="input" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Location" />
      </div>

      <ErrorBanner message={error} />
      {loading && !data ? (
        <Spinner waking={waking} label="Loading jobs..." />
      ) : data && (
        <>
          <p className="text-sm text-stone-500">{data.total} result{data.total === 1 ? '' : 's'}</p>
          {data.items.length === 0 ? (
            <div className="card text-center text-stone-600">No jobs match your search yet.</div>
          ) : (
            <div className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
              {data.items.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          )}
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  )
}
