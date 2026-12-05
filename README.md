# ProofBoard: apply by doing

> A blind hiring portal where nobody sees your name until you have proven your skill.

[![CI](https://github.com/alibhatti59/job-portal/actions/workflows/ci.yml/badge.svg)](https://github.com/alibhatti59/job-portal/actions/workflows/ci.yml)

**Live demo:** https://YOUR-APP.vercel.app  
**API docs:** https://YOUR-API.onrender.com/docs  
*(The API runs on a free tier and sleeps when idle. The first request can take up to a minute.)*

Built for the **Global Institute of Science & Technology (GIST) 4-Week Remote Internship**, Full-Stack Web Development, **Task 4: Production-Ready Full-Stack Application**.

![Home page](docs/screenshots/home.png)

## The problem

Most job portals work like this: upload a resume, hope for the best. Resumes reward polish over skill, names invite bias, and most applicants never hear back.

## The idea

ProofBoard changes four things:

1. **Apply by proof.** Every job comes with a small, real task (for example, "write a 150-word product description"). Students submit their work instead of a resume.
2. **Blind review.** Companies see "Candidate #A7F3", not a name. They score the work against a weighted rubric that was published up front. Applicants are auto-ranked by score.
3. **Identity is revealed only on shortlisting.** Until then, the company judges the work alone.
4. **Mandatory feedback.** A company cannot reject a candidate without writing feedback, which removes the ghosting problem.

Work that gets shortlisted appears on a public **Proof Profile**, so a student's resume becomes evidence.

## Features

| Role | What they can do |
|---|---|
| **Student** | Register and log in, search and filter jobs, read the task and rubric, submit work, track status and feedback, share a public Proof Profile |
| **Company** | Post a job with a task and weighted rubric (2 to 6 criteria), review applicants blind, score each criterion, shortlist (reveals identity), reject with required feedback, hire, close a job |
| **Admin** | Approve or reject new listings, deactivate or reactivate users, see platform stats |

**What makes it different**
- **Truly blind review:** names, emails, phone numbers, handles and links are masked automatically in submissions until a candidate is shortlisted
- **Responsiveness score:** every job shows how often its company replies to applicants and how fast, which is possible because feedback is mandatory
- **Score breakdown:** candidates see their score per criterion with the reviewer's comments, and the Proof Profile draws a skill radar chart from real scores
- **Rubric templates** for writing, coding, design and data tasks
- Dark mode, toast notifications and skeleton loaders

**Engineering highlights**
- JWT authentication with bcrypt password hashing and role-based route guards (backend and frontend)
- REST API with Pydantic validation and consistent JSON error responses
- Search, filters and pagination on the jobs list (debounced on the client)
- Business rules enforced on the server: one application per student per job, every criterion scored before shortlisting, only shortlisted candidates can be hired, identity hidden until shortlisting
- Loading, empty and error states on every page, plus a "waking up the server" state for sleeping free hosting
- Responsive UI with a mobile menu
- Automated tests for the blind-review flow, redaction, response stats and auth rules, run on every push by GitHub Actions

## Screenshots

| Jobs and search | Job detail and apply |
|---|---|
| ![Jobs](docs/screenshots/jobs.png) | ![Job detail](docs/screenshots/job-detail.png) |

| Blind review leaderboard | Scoring a candidate |
|---|---|
| ![Review](docs/screenshots/review.png) | ![Scoring](docs/screenshots/scoring.png) |

| Proof Profile | Admin dashboard |
|---|---|
| ![Profile](docs/screenshots/profile.png) | ![Admin](docs/screenshots/admin.png) |

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Pydantic, PyJWT, bcrypt |
| Database | PostgreSQL (Neon) in production, SQLite for local development |
| Hosting | Vercel (frontend), Render (API), Neon (database), all on free tiers |
| Testing | pytest, httpx |

## Architecture

```
React (Vercel)  --HTTPS/JSON-->  FastAPI (Render)  --SQL-->  PostgreSQL (Neon)
```

```
users --+-- companies -- jobs --+-- criteria (rubric)
        |                       +-- applications -- scores
        +-------------------------------+ (student_id)
```

## API overview

| Area | Endpoint | Access |
|---|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | Public / any user |
| Jobs | `GET /jobs` (search, filter, paginate), `GET /jobs/{id}` | Public |
| Jobs | `POST /jobs`, `GET /jobs/mine`, `PATCH /jobs/{id}/close` | Company |
| Apply | `POST /jobs/{id}/apply`, `GET /applications/mine` | Student |
| Review | `GET /jobs/{id}/applications` (anonymous, ranked) | Company |
| Review | `POST /applications/{id}/score`, `PATCH .../shortlist`, `PATCH .../reject`, `PATCH .../hire` | Company |
| Profile | `GET /profiles/{user_id}` | Public |
| Public | `GET /stats` (home page numbers) | Public |
| Admin | `GET /admin/jobs/pending`, `PATCH /admin/jobs/{id}/status`, `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/{id}/active` | Admin |

Interactive documentation is generated automatically at `/docs`.

## Run it locally

**Requirements:** Python 3.12 or newer, Node.js 20 or newer.

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows (macOS/Linux: source .venv/bin/activate)
pip install -r requirements-dev.txt
```

Create `backend/.env`:

```
DATABASE_URL=sqlite:///./proofboard.db
SECRET_KEY=generate-with-the-command-below
CORS_ORIGINS=http://localhost:5173
```

Generate a secret key with `python -c "import secrets; print(secrets.token_hex(32))"`.

```bash
python seed_admin.py            # create the first admin account
python seed_demo.py             # optional: demo company, job and applicants
uvicorn app.main:app --reload   # API at http://127.0.0.1:8000/docs
pytest                          # run the tests
```

The demo data creates `company@demo.com`, `company2@demo.com` and three students (`student1@demo.com` to `student3@demo.com`), all with the password `Demo12345!`. The login page has "Demo student" and "Demo company" buttons that use them. Set `VITE_DEMO_LOGIN=false` on the frontend to hide the buttons, and remove the demo accounts before real use.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173
```

Create `frontend/.env` if your API is not at the default address:

```
VITE_API_URL=http://127.0.0.1:8000
```

## Deployment

| Service | Setting |
|---|---|
| **Neon** | Create a Postgres project and copy the connection string |
| **Render** (Web Service) | Root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| **Render env vars** | `DATABASE_URL` (Neon string), `SECRET_KEY` (new random value), `CORS_ORIGINS` (your Vercel URL) |
| **Vercel** | Root directory `frontend`, framework Vite, env var `VITE_API_URL` set to the Render URL |

`frontend/vercel.json` rewrites all routes to `index.html` so React Router pages work on refresh.

## Project structure

```
job-portal/
  backend/
    app/
      main.py, config.py, database.py, models.py, schemas.py, auth.py
      routers/   auth.py  jobs.py  applications.py  profiles.py  admin.py
    tests/       test_api.py
    seed_admin.py  seed_demo.py
  frontend/
    src/
      api/       client.js        fetch wrapper, token handling, retry for sleeping servers
      context/   AuthContext.jsx
      hooks/     useApi.js
      components/  Navbar, ProtectedRoute, JobCard, Pagination, RubricBuilder, ScoreForm, ...
      pages/     Home, Login, Register, Jobs, JobDetail, student/, company/, admin/
```

## What I learned

- Designing role-based access on both the API and the UI, and keeping the rules that matter (blind review, required feedback) on the server where they cannot be bypassed
- Modelling a weighted scoring rubric and ranking results with it
- Deploying a three-part stack on free tiers and handling cold starts gracefully
- Debugging real deployment issues, such as database driver selection and CORS

## Roadmap

- Email notifications when an application changes status
- File uploads for submissions
- Multiple reviewers per company with score averaging
- Apply-by deadlines and applicant limits
- Rate limiting and refresh tokens

## Author

**Ali Hassnain Bhatti**  
GitHub: https://github.com/alibhatti59  
LinkedIn: add your profile link

Built during the GIST Remote Internship 2026. Thanks to the GIST team and coordinator Zaid Hussain Dahar.
