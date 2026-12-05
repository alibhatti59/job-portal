// Shows how reliably a company answers candidates (feedback is mandatory on ProofBoard).
export default function ResponseBadge({ rate, days }) {
  if (rate == null) {
    return <span className="badge bg-stone-100 text-stone-600" title="No applicants yet">New employer</span>
  }
  const tone = rate >= 80 ? 'bg-emerald-100 text-emerald-800' : rate >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700'
  return (
    <span className={`badge ${tone}`} title="Share of this company's applicants who received a decision">
      Replies to {rate}%{days != null ? ` · ~${days} day${days === 1 ? '' : 's'}` : ''}
    </span>
  )
}
