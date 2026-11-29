import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const IDEAS = [
  ['Apply by proof', 'Every job comes with a small real task. You submit your work, not a resume.'],
  ['Blind review', 'Companies see "Candidate #A7F3", never your name, and score your work against a rubric they published up front.'],
  ['Feedback is mandatory', 'A company cannot reject you without telling you why. No more ghosting.'],
  ['Your Proof Profile', 'Work that gets shortlisted lives on a public page. Your resume becomes evidence.'],
]

export default function Home() {
  const { user } = useAuth()
  return (
    <div className="space-y-14 py-6">
      <section className="py-10 text-center sm:py-16">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-brand">Blind hiring, by skill</p>
        <h1 className="mx-auto max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
          Nobody sees your name until you have proven your skill.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-stone-600">
          ProofBoard is a job portal where you apply by doing the work. Companies judge the result, not the résumé.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/jobs" className="btn-primary px-6 py-3">Browse open tasks</Link>
          {!user && <Link to="/register" className="btn-outline px-6 py-3">Create an account</Link>}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {IDEAS.map(([title, text], i) => (
          <div key={title} className="card">
            <span className="font-display text-2xl font-bold text-amber-proof">{i + 1}</span>
            <h2 className="mt-1 text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-stone-600">{text}</p>
          </div>
        ))}
      </section>

      <section className="card grid gap-6 sm:grid-cols-3">
        <div>
          <h3 className="font-semibold">Students</h3>
          <p className="mt-1 text-sm text-stone-600">Pick a task, submit your work, track the status and read the feedback.</p>
        </div>
        <div>
          <h3 className="font-semibold">Companies</h3>
          <p className="mt-1 text-sm text-stone-600">Post a task with a weighted rubric, review candidates ranked by score, then shortlist.</p>
        </div>
        <div>
          <h3 className="font-semibold">Admins</h3>
          <p className="mt-1 text-sm text-stone-600">Approve listings and keep the board trustworthy.</p>
        </div>
      </section>
    </div>
  )
}
