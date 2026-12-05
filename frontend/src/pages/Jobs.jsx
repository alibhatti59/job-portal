import { useEffect, useState } from 'react'
import { CardSkeletons } from '../components/Skeleton'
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
  const filtered = q || jobType || location
  const clear = () => { setQ(''); setLocation(''); setJobType(''); setPage(1) }

  return (
    <div className="space-y-6 py-4">
      <div>
        <h1 className="text-3xl font-bold">Open tasks</h1>
        <p className="text-stone-600">Pick a job, do the task, and let your work speak.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-[250px_1fr]">
        <aside className="card h-fit space-y-5 md:sticky md:top-20">
          <div>
            <label className="label" htmlFor="q">Search</label>
            <input id="q" className="input" placeholder="Title or description" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div>
            <p className="label">Type</p>
            <div className="flex flex-wrap gap-2">
              {['', ...TYPES].map((t) => (
                <button
                  key={t || 'all'}
                  type="button"
                  onClick={() => { setJobType(t); setPage(1) }}
                  aria-pressed={jobType === t}
                  className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition ${jobType === t ? 'border-brand bg-brand text-white' : 'border-stone-300 hover:border-brand'}`}
                >
                  {t || 'All'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="loc">Location</label>
            <input id="loc" className="input" placeholder="e.g. Remote, Lahore" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          {filtered && <button className="btn-outline w-full" onClick={clear}>Clear filters</button>}
        </aside>

        <section aria-live="polite">
          <ErrorBanner message={error} />
          {loading && !data ? (
            waking ? <Spinner waking /> : <CardSkeletons n={3} />
          ) : data && (
            <>
              <p className="mb-3 text-sm text-stone-500">{data.total} result{data.total === 1 ? '' : 's'}</p>
              {data.items.length === 0 ? (
                <div className="card py-10 text-center">
                  <p className="font-medium">No jobs match your search.</p>
                  <p className="mt-1 text-sm text-stone-600">Try fewer filters or a different keyword.</p>
                  {filtered && <button className="btn-primary mt-4" onClick={clear}>Clear filters</button>}
                </div>
              ) : (
                <div className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
                  {data.items.map((job) => <JobCard key={job.id} job={job} />)}
                </div>
              )}
              <Pagination page={data.page} pages={data.pages} onChange={setPage} />
            </>
          )}
        </section>
      </div>
    </div>
  )
}
