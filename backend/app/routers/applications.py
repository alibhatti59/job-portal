import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..auth import require_roles
from ..database import get_db
from ..models import (AppStatus, Application, Company, Job, JobStatus, Role,
                      Score, User, now)
from ..redact import redact
from ..schemas import ApplyIn, FeedbackIn, ScoreIn

router = APIRouter(tags=["applications"])


# ---------- helpers ----------
def weighted_score(app: Application, criteria) -> float | None:
    """Weighted average (1-5). None until every criterion has been scored."""
    by_id = {s.criterion_id: s.value for s in app.scores}
    if not criteria or any(c.id not in by_id for c in criteria):
        return None
    total = sum(c.weight for c in criteria)
    return round(sum(by_id[c.id] * c.weight for c in criteria) / total, 2)


def breakdown(app: Application, criteria) -> list[dict]:
    """Per-criterion scores with the reviewer's comment."""
    by_id = {s.criterion_id: s for s in app.scores}
    return [{
        "name": c.name,
        "weight": c.weight,
        "value": by_id[c.id].value if c.id in by_id else None,
        "comment": by_id[c.id].comment if c.id in by_id else None,
    } for c in criteria]


def mark_decided(app: Application) -> None:
    if app.decided_at is None:
        app.decided_at = now()


def review_view(app: Application, criteria) -> dict:
    by_id = {s.criterion_id: s.value for s in app.scores}
    comments = {s.criterion_id: s.comment for s in app.scores}
    # Blind review: strip emails, links, phone numbers and the candidate's own name
    if app.identity_revealed:
        text, hidden = app.submission_text, 0
    else:
        text, hidden = redact(app.submission_text, app.student.name)
    data = {
        "id": app.id,
        "alias": app.alias,
        "submission_text": text,
        "redactions": hidden,
        "submission_url": app.submission_url,
        "status": app.status.value,
        "feedback": app.feedback,
        "score": weighted_score(app, criteria),
        "scores": {c.name: by_id.get(c.id) for c in criteria},
        "comments": {c.name: comments.get(c.id) for c in criteria},
        "identity_revealed": app.identity_revealed,
        "created_at": app.created_at,
    }
    # Blind review: identity is only included after shortlisting
    if app.identity_revealed:
        data["student"] = {"name": app.student.name, "email": app.student.email}
    return data


def company_job_or_404(db: Session, user: User, job_id: int) -> Job:
    job = db.get(Job, job_id)
    company = db.scalar(select(Company).where(Company.owner_id == user.id))
    if not job or not company or job.company_id != company.id:
        raise HTTPException(404, "Job not found")
    return job


def owned_application(db: Session, user: User, app_id: int) -> Application:
    app = db.get(Application, app_id)
    if not app:
        raise HTTPException(404, "Application not found")
    company_job_or_404(db, user, app.job_id)  # raises 404 if not theirs
    return app


# ---------- student ----------
@router.post("/jobs/{job_id}/apply", status_code=201)
def apply(job_id: int, data: ApplyIn,
          user: User = Depends(require_roles(Role.student)),
          db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job or job.status != JobStatus.open:
        raise HTTPException(404, "Job not found")
    if db.scalar(select(Application).where(
            Application.job_id == job_id, Application.student_id == user.id)):
        raise HTTPException(409, "You already applied to this job")

    taken = set(db.scalars(select(Application.alias).where(Application.job_id == job_id)))
    alias = secrets.token_hex(2).upper()
    while alias in taken:
        alias = secrets.token_hex(2).upper()

    app = Application(job_id=job_id, student_id=user.id, alias=alias,
                      submission_text=data.submission_text.strip(),
                      submission_url=data.submission_url)
    db.add(app)
    db.commit()
    return {"id": app.id, "alias": app.alias, "status": app.status.value}


@router.get("/applications/mine")
def my_applications(user: User = Depends(require_roles(Role.student)),
                    db: Session = Depends(get_db)):
    apps = db.scalars(select(Application).where(Application.student_id == user.id)
                      .options(selectinload(Application.job).selectinload(Job.company),
                               selectinload(Application.job).selectinload(Job.criteria),
                               selectinload(Application.scores))
                      .order_by(Application.created_at.desc())).all()
    out = []
    for a in apps:
        decided = a.status != AppStatus.submitted
        out.append({
            "id": a.id,
            "job_id": a.job_id,
            "job_title": a.job.title,
            "company": a.job.company.name,
            "alias": a.alias,
            "status": a.status.value,
            "feedback": a.feedback,
            "created_at": a.created_at,
            # scores and comments are shared with the student once the company has decided
            "score": weighted_score(a, a.job.criteria) if decided else None,
            "breakdown": breakdown(a, a.job.criteria) if decided else [],
        })
    return out


# ---------- company: blind review ----------
@router.get("/jobs/{job_id}/applications")
def job_applications(job_id: int, user: User = Depends(require_roles(Role.company)),
                     db: Session = Depends(get_db)):
    job = company_job_or_404(db, user, job_id)
    apps = db.scalars(select(Application).where(Application.job_id == job_id)
                      .options(selectinload(Application.scores),
                               selectinload(Application.student))).all()
    items = [review_view(a, job.criteria) for a in apps]
    # ranked: highest weighted score first, unscored last (oldest first)
    items.sort(key=lambda i: (i["score"] is None, -(i["score"] or 0), i["created_at"]))
    return {"job_id": job.id, "title": job.title,
            "criteria": [{"id": c.id, "name": c.name, "weight": c.weight} for c in job.criteria],
            "applications": items}


@router.post("/applications/{app_id}/score")
def score_application(app_id: int, data: ScoreIn,
                      user: User = Depends(require_roles(Role.company)),
                      db: Session = Depends(get_db)):
    app = owned_application(db, user, app_id)
    if app.status in (AppStatus.rejected, AppStatus.hired):
        raise HTTPException(409, f"Cannot score an application that is {app.status.value}")
    criteria = {c.id: c for c in app.job.criteria}
    existing = {s.criterion_id: s for s in app.scores}
    for item in data.scores:
        if item.criterion_id not in criteria:
            raise HTTPException(422, f"Criterion {item.criterion_id} does not belong to this job")
        comment = (item.comment or "").strip() or None
        if item.criterion_id in existing:
            existing[item.criterion_id].value = item.value
            existing[item.criterion_id].comment = comment
        else:
            app.scores.append(Score(criterion_id=item.criterion_id, value=item.value,
                                    comment=comment))
    db.commit()
    db.refresh(app)
    return review_view(app, app.job.criteria)


@router.patch("/applications/{app_id}/shortlist")
def shortlist(app_id: int, user: User = Depends(require_roles(Role.company)),
              db: Session = Depends(get_db)):
    app = owned_application(db, user, app_id)
    if app.status != AppStatus.submitted:
        raise HTTPException(409, f"Application is already {app.status.value}")
    if weighted_score(app, app.job.criteria) is None:
        raise HTTPException(409, "Score every rubric criterion before shortlisting")
    app.status = AppStatus.shortlisted
    app.identity_revealed = True  # blind review ends here
    mark_decided(app)
    db.commit()
    db.refresh(app)
    return review_view(app, app.job.criteria)


@router.patch("/applications/{app_id}/reject")
def reject(app_id: int, data: FeedbackIn,
           user: User = Depends(require_roles(Role.company)),
           db: Session = Depends(get_db)):
    app = owned_application(db, user, app_id)
    if app.status in (AppStatus.rejected, AppStatus.hired):
        raise HTTPException(409, f"Application is already {app.status.value}")
    app.status = AppStatus.rejected
    app.feedback = data.feedback.strip()  # feedback is mandatory
    mark_decided(app)
    db.commit()
    db.refresh(app)
    return review_view(app, app.job.criteria)


@router.patch("/applications/{app_id}/hire")
def hire(app_id: int, user: User = Depends(require_roles(Role.company)),
         db: Session = Depends(get_db)):
    app = owned_application(db, user, app_id)
    if app.status != AppStatus.shortlisted:
        raise HTTPException(409, "Only shortlisted applicants can be hired")
    app.status = AppStatus.hired
    db.commit()
    db.refresh(app)
    return review_view(app, app.job.criteria)
