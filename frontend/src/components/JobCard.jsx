import { Link } from 'react-router-dom'

export default function JobCard({ job }) {
  return (
    <Link to={`/jobs/${job.id}`} className="card block transition hover:border-brand hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">{job.title}</h3>
          <p className="text-sm text-stone-600">{job.company_name}</p>
        </div>
        <span className="badge bg-brand-soft capitalize text-brand">{job.job_type}</span>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-stone-700">{job.description}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
        <span>{job.location}</span>
        <span>Rubric: {job.criteria.map((c) => c.name).join(', ')}</span>
      </div>
    </Link>
  )
}
