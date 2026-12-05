import { colorFor, initials } from '../lib/format'

export default function Avatar({ name, size = 'h-12 w-12 text-base' }) {
  return (
    <div
      aria-hidden="true"
      className={`${size} flex shrink-0 items-center justify-center rounded-xl font-display font-bold text-white`}
      style={{ backgroundColor: colorFor(name) }}
    >
      {initials(name)}
    </div>
  )
}
