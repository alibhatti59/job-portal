const STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  open: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-stone-200 text-stone-700',
  submitted: 'bg-sky-100 text-sky-800',
  shortlisted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
  hired: 'bg-brand text-white',
}

export default function StatusBadge({ status }) {
  return <span className={`badge capitalize ${STYLES[status] || 'bg-stone-100 text-stone-700'}`}>{status}</span>
}
