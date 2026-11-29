export default function Spinner({ label = 'Loading...', waking = false }) {
  return (
    <div className="p-10 text-center text-stone-500">
      <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-brand" />
      <p>{waking ? 'Waking up the server...' : label}</p>
      {waking && (
        <p className="mt-1 text-xs">Free hosting sleeps when idle. This can take up to a minute.</p>
      )}
    </div>
  )
}
