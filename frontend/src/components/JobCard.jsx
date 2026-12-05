import { Link } from 'react-router-dom'
import { timeAgo } from '../lib/format'
import Avatar from './Avatar'
import ResponseBadge from './ResponseBadge'

export default function JobCard({ job }) {
  return (
    <Link to={`/jobs/${job.id}`} className="card group block transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md">
      <div className="flex gap-4">
        <Avatar name={job.company_name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-lg font-semibold group-hover:text-brand">{job.title}</h3>
              <p className="text-sm text-stone-600">{job.company_name} &middot; {job.location}</p>
            </div>
            <span className="badge bg-brand-soft capitalize text-brand">{job.job_type}</span>
          </div>
          <p className="mt-2 line-clamp-2 text-sm text-stone-700">{job.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {job.criteria.slice(0, 3).map((c) => (
              <span key={c.id} className="badge bg-stone-100 text-stone-600">{c.name}</span>
            ))}
            {job.criteria.length > 3 && <span className="text-xs text-stone-500">+{job.criteria.length - 3}</span>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
            <ResponseBadge rate={job.response_rate} days={job.avg_response_days} />
            <span>{job.applicant_count} applicant{job.applicant_count === 1 ? '' : 's'}</span>
            <span>posted {timeAgo(job.created_at)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
