import { CardSkeletons } from './Skeleton'

// Shows skeleton cards while loading, and a clear message when the free server is waking up.
export default function Spinner({ label = 'Loading...', waking = false }) {
  if (!waking) {
    return (
      <div className="py-6" role="status" aria-label={label}>
        <CardSkeletons n={2} />
      </div>
    )
  }
  return (
    <div className="p-10 text-center text-stone-500" role="status">
      <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-brand" />
      <p className="font-medium">Waking up the server...</p>
      <p className="mt-1 text-xs">Free hosting sleeps when idle. This can take up to a minute.</p>
    </div>
  )
}
