import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-3 shadow">
      <Link to="/" className="text-lg font-bold">ProofBoard</Link>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Link to="/jobs">Jobs</Link>
        {user?.role === 'student' && <Link to="/my-applications">My applications</Link>}
        {user?.role === 'company' && <><Link to="/company/jobs">My jobs</Link><Link to="/company/post">Post a job</Link></>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user ? <button onClick={logout}>Log out</button> : <><Link to="/login">Log in</Link><Link to="/register">Register</Link></>}
      </div>
    </nav>
  )
}
