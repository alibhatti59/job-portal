export default function ErrorBanner({ message }) {
  if (!message) return null
  return <p className="rounded bg-red-50 p-3 text-sm text-red-700">{message}</p>
}
