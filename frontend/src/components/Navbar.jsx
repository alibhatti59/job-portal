import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

const link = ({ isActive }) =>
  `rounded px-2 py-1 transition ${isActive ? 'bg-brand-soft text-brand' : 'text-stone-700 hover:text-brand'}`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const onLogout = () => { logout(); close(); navigate('/') }

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-paper/90 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" onClick={close} className="font-display text-xl font-bold text-brand">
          ProofBoard
        </Link>
        <button className="rounded p-1 text-2xl sm:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? '✕' : '☰'}
        </button>
        <div
          className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-2 border-b border-stone-200 bg-paper p-4 text-sm sm:static sm:flex sm:flex-row sm:items-center sm:gap-3 sm:border-0 sm:bg-transparent sm:p-0`}
          onClick={close}
        >
          <NavLink to="/jobs" className={link}>Jobs</NavLink>
          {user?.role === 'student' && (
            <>
              <NavLink to="/my-applications" className={link}>My applications</NavLink>
              <NavLink to={`/profile/${user.id}`} className={link}>My Proof Profile</NavLink>
            </>
          )}
          {user?.role === 'company' && (
            <>
              <NavLink to="/company/jobs" className={link}>My jobs</NavLink>
              <NavLink to="/company/post" className={link}>Post a job</NavLink>
            </>
          )}
          {user?.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}
          <ThemeToggle />
          {user ? (
            <>
              <span className="hidden text-stone-500 lg:inline">{user.name}</span>
              <button className="btn-outline" onClick={onLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={link}>Log in</NavLink>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
