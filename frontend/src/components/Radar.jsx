// Small SVG radar chart. data: [{ label, value }] with values from 0 to 5.
export default function Radar({ data, size = 280 }) {
  if (data.length < 3) return null
  const c = size / 2
  const r = size / 2 - 52
  const n = data.length
  const point = (i, v) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2
    return [c + Math.cos(a) * r * (v / 5), c + Math.sin(a) * r * (v / 5)]
  }
  const ring = (v) => data.map((_, i) => point(i, v).join(',')).join(' ')
  const shape = data.map((d, i) => point(i, d.value).join(',')).join(' ')

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-xs" role="img"
      aria-label={`Skill chart: ${data.map((d) => `${d.label} ${d.value.toFixed(1)}`).join(', ')}`}>
      {[1, 2, 3, 4, 5].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" stroke="currentColor" strokeOpacity="0.2" />
      ))}
      {data.map((_, i) => {
        const [x, y] = point(i, 5)
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="currentColor" strokeOpacity="0.2" />
      })}
      <polygon points={shape} fill="#1F4D3F" fillOpacity="0.28" stroke="#1F4D3F" strokeWidth="2" />
      {data.map((d, i) => {
        const [x, y] = point(i, d.value)
        return <circle key={d.label} cx={x} cy={y} r="3.5" fill="#E8A33D" />
      })}
      {data.map((d, i) => {
        const [x, y] = point(i, 5.9)
        const anchor = x < c - 5 ? 'end' : x > c + 5 ? 'start' : 'middle'
        return (
          <text key={d.label} x={x} y={y} textAnchor={anchor} dominantBaseline="middle"
            fontSize="11" fill="currentColor" fillOpacity="0.8">
            {d.label.length > 14 ? `${d.label.slice(0, 13)}…` : d.label}
          </text>
        )
      })}
    </svg>
  )
}
