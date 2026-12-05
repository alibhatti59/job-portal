import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ErrorBanner from '../../components/ErrorBanner'
import Radar from '../../components/Radar'
import ScoreBars from '../../components/ScoreBars'
import Spinner from '../../components/Spinner'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../context/ToastContext'
import useApi from '../../hooks/useApi'

// average score per rubric criterion name across every proof
function skillAverages(proofs) {
  const acc = {}
  proofs.forEach((p) => p.breakdown.forEach((b) => {
    if (b.value == null) return
    acc[b.name] = acc[b.name] || { sum: 0, n: 0 }
    acc[b.name].sum += b.value
    acc[b.name].n += 1
  }))
  return Object.entries(acc)
    .map(([label, { sum, n }]) => ({ label, value: sum / n, n }))
    .sort((a, b) => b.n - a.n || b.value - a.value)
    .slice(0, 6)
}

export default function ProofProfile() {
  const { id } = useParams()
  const toast = useToast()
  const { data, error, loading, waking } = useApi(`/profiles/${id}`)
  const [copied, setCopied] = useState(false)

  if (loading) return <Spinner waking={waking} />
  if (error) return <div className="space-y-4 py-6"><ErrorBanner message={error} /><Link to="/" className="text-brand underline">Home</Link></div>

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast.success('Profile link copied')
      setTimeout(() => setCopied(false), 2000)
    } catch { toast.error('Could not copy. Copy the address bar instead.') }
  }

  const skills = skillAverages(data.proofs)
  const scored = data.proofs.filter((p) => p.score != null)
  const avg = scored.length ? scored.reduce((s, p) => s + p.score, 0) / scored.length : null

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-brand">Proof Profile</p>
          <h1 className="text-3xl font-bold">{data.name}</h1>
          {avg != null && (
            <p className="mt-1 text-sm text-stone-600">
              {data.proofs.length} verified proof{data.proofs.length === 1 ? '' : 's'} &middot; average score {avg.toFixed(1)} / 5
            </p>
          )}
        </div>
        <button className="btn-outline" onClick={copy}>{copied ? 'Link copied' : 'Copy profile link'}</button>
      </div>

      {data.proofs.length === 0 ? (
        <div className="card py-10 text-center text-stone-600">
          No proofs yet. Work appears here once a company shortlists it.
        </div>
      ) : (
        <>
          {skills.length >= 3 && (
            <section className="card">
              <h2 className="mb-2 text-lg font-semibold">Skill profile</h2>
              <p className="mb-2 text-xs text-stone-500">Average reviewer score per criterion, across all proofs.</p>
              <Radar data={skills} />
            </section>
          )}
          <div className="space-y-4">
            {data.proofs.map((p, i) => (
              <article key={i} className="card">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold">{p.job_title}</h2>
                    <p className="text-sm text-stone-600">{p.company}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.score != null && <span className="badge bg-amber-100 text-amber-800">Score {p.score.toFixed(1)} / 5</span>}
                    <StatusBadge status={p.status} />
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-stone-700">{p.submission_text}</p>
                {p.submission_url && (
                  <a href={p.submission_url} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block text-sm text-brand underline">
                    View the work
                  </a>
                )}
                <div className="mt-4"><ScoreBars items={p.breakdown} compact /></div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
