import { useState } from 'react'

// criteria: [{id, name, weight}]; initial: {criterionName: value | null}
export default function ScoreForm({ criteria, initial, onSave, busy }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(criteria.map((c) => [c.id, initial?.[c.name] ?? 3]))
  )

  const submit = (e) => {
    e.preventDefault()
    onSave(criteria.map((c) => ({ criterion_id: c.id, value: values[c.id] })))
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg bg-stone-50 p-4">
      {criteria.map((c) => (
        <div key={c.id}>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor={`c-${c.id}`} className="font-medium">
              {c.name} <span className="text-xs font-normal text-stone-500">(weight {c.weight})</span>
            </label>
            <span className="font-mono text-brand">{values[c.id]} / 5</span>
          </div>
          <input
            id={`c-${c.id}`}
            type="range"
            min={1}
            max={5}
            step={1}
            value={values[c.id]}
            onChange={(e) => setValues({ ...values, [c.id]: Number(e.target.value) })}
            className="w-full accent-brand"
          />
        </div>
      ))}
      <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save scores'}</button>
    </form>
  )
}
