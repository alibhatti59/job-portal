# ProofBoard

A blind, proof-based hiring portal: candidates apply by **doing a small real task**, companies review the work **anonymously** against a weighted rubric, and identities are revealed only after shortlisting. Every rejection must include feedback.

Built for the GIST Remote Internship, Full-Stack Development, Task 4.

## Features
- 3 roles: student, company, admin (JWT auth, role-based access)
- Jobs with a task brief and weighted rubric, admin approval, search and pagination
- Blind review with auto-ranking by weighted score
- Mandatory rejection feedback
- Public Proof Profile showing scored work
- Validation and consistent error responses

## Tech
FastAPI, SQLAlchemy, PostgreSQL (Neon) / SQLite for local dev, React + Vite, React Router, Tailwind CSS.

## Run locally
**Backend**
```bash
cd backend
python -m venv .venv && .venv\Scripts\activate      # Windows
pip install -r requirements-dev.txt
# create backend/.env with DATABASE_URL, SECRET_KEY, CORS_ORIGINS
python seed_admin.py
uvicorn app.main:app --reload                        # docs at /docs
pytest                                               # run the tests
```
**Frontend**
```bash
cd frontend
npm install
npm run dev
```

## Screenshots
_Add screenshots here before submitting._

## Deployment (free tiers)
Frontend on Vercel, API on Render, database on Neon. Set `DATABASE_URL`, `SECRET_KEY` and `CORS_ORIGINS` as environment variables on Render, and `VITE_API_URL` on Vercel.
