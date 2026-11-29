import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="font-display text-6xl font-bold text-amber-proof">404</p>
      <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
      <Link to="/" className="btn-primary mt-6">Back home</Link>
    </div>
  )
}
