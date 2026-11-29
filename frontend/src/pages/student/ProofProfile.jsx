import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ErrorBanner from '../../components/ErrorBanner'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import useApi from '../../hooks/useApi'

export default function ProofProfile() {
  const { id } = useParams()
  const { data, error, loading, waking } = useApi(`/profiles/${id}`)
  const [copied, setCopied] = useState(false)

  if (loading) return <Spinner waking={waking} />
  if (error) return <div className="space-y-4 py-6"><ErrorBanner message={error} /><Link to="/" className="text-brand underline">Home</Link></div>

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard blocked: ignore */ }
  }

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-brand">Proof Profile</p>
          <h1 className="text-3xl font-bold">{data.name}</h1>
        </div>
        <button className="btn-outline" onClick={copy}>{copied ? 'Link copied' : 'Copy profile link'}</button>
      </div>

      {data.proofs.length === 0 ? (
        <div className="card text-center text-stone-600">
          No proofs yet. Work appears here once a company shortlists it.
        </div>
      ) : (
        <div className="space-y-4">
          {data.proofs.map((p, i) => (
            <article key={i} className="card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">{p.job_title}</h2>
                  <p className="text-sm text-stone-600">{p.company}</p>
                </div>
                <div className="flex items-center gap-2">
                  {p.score != null && (
                    <span className="badge bg-amber-100 text-amber-800">Score {p.score.toFixed(1)} / 5</span>
                  )}
                  <StatusBadge status={p.status} />
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-stone-700">{p.submission_text}</p>
              {p.submission_url && (
                <a href={p.submission_url} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block text-sm text-brand underline">
                  View the work
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
