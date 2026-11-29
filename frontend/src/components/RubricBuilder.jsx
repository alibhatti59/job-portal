const MIN = 2
const MAX = 6

export default function RubricBuilder({ value, onChange }) {
  const update = (i, patch) => onChange(value.map((c, idx) => (idx === i ? { ...c, ...patch } : c)))
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i))
  const add = () => onChange([...value, { name: '', weight: 3 }])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="label mb-0">Scoring rubric</p>
          <p className="text-xs text-stone-500">{MIN} to {MAX} criteria. Candidates see this before they apply.</p>
        </div>
        <button type="button" className="btn-outline" onClick={add} disabled={value.length >= MAX}>
          Add criterion
        </button>
      </div>
      {value.map((c, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
          <input
            className="input"
            placeholder="e.g. Clarity"
            aria-label={`Criterion ${i + 1} name`}
            maxLength={100}
            value={c.name}
            onChange={(e) => update(i, { name: e.target.value })}
          />
          <select
            className="input w-28"
            aria-label={`Criterion ${i + 1} weight`}
            value={c.weight}
            onChange={(e) => update(i, { weight: Number(e.target.value) })}
          >
            {[1, 2, 3, 4, 5].map((w) => <option key={w} value={w}>Weight {w}</option>)}
          </select>
          <button
            type="button"
            className="rounded p-2 text-stone-500 hover:text-red-600 disabled:opacity-30"
            onClick={() => remove(i)}
            disabled={value.length <= MIN}
            aria-label={`Remove criterion ${i + 1}`}
          >
            &#x2715;
          </button>
        </div>
      ))}
    </div>
  )
}
