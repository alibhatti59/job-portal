const COLORS = ['#1F4D3F', '#8A4B2D', '#3B4F8A', '#7A3E65', '#4A6B2A', '#8A6A1F']

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'

export const colorFor = (name = '') =>
  COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length]

// The API sends UTC timestamps; SQLite drops the "Z", so add it back before parsing
const toDate = (iso) => new Date(/(Z|[+-]\d\d:?\d\d)$/.test(iso) ? iso : `${iso}Z`)

export function timeAgo(iso) {
  const secs = Math.max(0, (Date.now() - toDate(iso).getTime()) / 1000)
  if (secs < 60) return 'just now'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  return toDate(iso).toLocaleDateString()
}
