import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-stone-500 sm:flex-row">
        <p><span className="font-display font-bold text-brand">ProofBoard</span> &middot; apply by doing</p>
        <nav className="flex gap-4">
          <Link to="/jobs" className="hover:text-brand">Jobs</Link>
          <Link to="/register" className="hover:text-brand">Register</Link>
          <a href="https://github.com/alibhatti59/job-portal" target="_blank" rel="noreferrer noopener" className="hover:text-brand">GitHub</a>
        </nav>
        <p>Built during the GIST Remote Internship</p>
      </div>
    </footer>
  )
}
