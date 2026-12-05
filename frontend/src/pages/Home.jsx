import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import useApi from '../hooks/useApi'

const STEPS = [
  ['Pick a task', 'Every job comes with a small, real task and a public scoring rubric. No resume needed.'],
  ['Do the work', 'Submit your answer. Your name, email and links are hidden from the reviewer automatically.'],
  ['Get judged on skill', 'Companies score each criterion blind. Shortlisting reveals you, and rejections always come with feedback.'],
]

const IDEAS = [
  ['Apply by proof', 'Your work is your application.'],
  ['Truly blind', 'Names, emails, phone numbers and links are masked during review.'],
  ['Feedback is mandatory', 'No rejection without a reason. No ghosting.'],
  ['Your Proof Profile', 'Shortlisted work becomes a public, scored portfolio.'],
]

// A static example of what a company sees. No real data.
function ExampleCard() {
  const rows = [['Clarity', 5], ['Creativity', 4], ['Tone fit', 4]]
  return (
    <div className="card relative mx-auto w-full max-w-sm rotate-1 shadow-lg" aria-hidden="true">
      <span className="absolute -top-3 right-4 badge bg-amber-100 text-amber-800">Example</span>
      <div className="flex items-center justify-between">
        <p className="font-semibold">Candidate <span className="font-mono">#A7F3</span></p>
        <span className="badge bg-amber-100 text-amber-800">Score 4.5 / 5</span>
      </div>
      <p className="mt-3 rounded-lg bg-stone-50 p-3 text-sm text-stone-700">
        Refill the day. A bottle built for long mornings. Contact: <span className="rounded bg-stone-300 px-1 text-stone-600">[email hidden]</span>
      </p>
      <ul className="mt-4 space-y-2">
        {rows.map(([name, v]) => (
          <li key={name} className="text-xs">
            <div className="flex justify-between"><span>{name}</span><span className="font-mono">{v}/5</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-stone-200"><div className="h-full rounded-full bg-brand" style={{ width: `${v * 20}%` }} /></div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-stone-500">&#128274; Identity hidden until shortlisted</p>
    </div>
  )
}

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="font-display text-3xl font-bold text-brand">{value ?? '-'}</p>
      <p className="text-sm text-stone-600">{label}</p>
    </div>
  )
}

export default function Home() {
  const { user } = useAuth()
  const { data: stats } = useApi('/stats')

  return (
    <div className="space-y-16 py-4">
      <section className="grid items-center gap-10 py-6 md:grid-cols-2 md:py-12">
        <div>
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-brand">Blind hiring, by skill</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Nobody sees your name until you have proven your skill.
          </h1>
          <p className="mt-5 max-w-lg text-stone-600">
            ProofBoard is a job portal where you apply by doing the work. Companies judge the result, not the resume, and they have to tell you why when they say no.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/jobs" className="btn-primary px-6 py-3">Browse open tasks</Link>
            {!user && <Link to="/register" className="btn-outline px-6 py-3">Create an account</Link>}
          </div>
        </div>
        <ExampleCard />
      </section>

      <section className="card grid grid-cols-3 gap-4 py-6" aria-label="Platform numbers">
        <Stat value={stats?.jobs_open} label="Open tasks" />
        <Stat value={stats?.applications} label="Submissions" />
        <Stat value={stats?.feedback_sent} label="Feedback sent" />
      </section>

      <section>
        <h2 className="mb-6 text-center text-2xl font-bold">How it works</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="card">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-stone-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {IDEAS.map(([title, text]) => (
          <div key={title} className="card border-l-4 border-l-amber-proof">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-stone-600">{text}</p>
          </div>
        ))}
      </section>

      {!user && (
        <section className="rounded-2xl bg-brand px-6 py-10 text-center text-white">
          <h2 className="text-2xl font-bold">Ready to show what you can do?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/80">Students apply for free. Companies post a task and find talent by evidence.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn bg-white text-brand hover:bg-stone-100">Get started</Link>
            <Link to="/login" className="btn border border-white/40 text-white hover:bg-white/10">Try the demo</Link>
          </div>
        </section>
      )}
    </div>
  )
}
