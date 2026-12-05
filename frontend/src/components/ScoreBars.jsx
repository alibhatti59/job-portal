// Per-criterion scores as bars, with the reviewer's comment underneath.
export default function ScoreBars({ items, compact = false }) {
  const rows = items.filter((i) => i.value != null)
  if (rows.length === 0) return null
  return (
    <ul className={compact ? 'space-y-2' : 'space-y-3'}>
      {rows.map((i) => (
        <li key={i.name}>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">
              {i.name} <span className="text-xs font-normal text-stone-500">x{i.weight}</span>
            </span>
            <span className="font-mono text-xs text-stone-600">{i.value} / 5</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-200" role="img" aria-label={`${i.name}: ${i.value} out of 5`}>
            <div className="h-full rounded-full bg-brand" style={{ width: `${(i.value / 5) * 100}%` }} />
          </div>
          {i.comment && <p className="mt-1 text-xs italic text-stone-600">&ldquo;{i.comment}&rdquo;</p>}
        </li>
      ))}
    </ul>
  )
}
