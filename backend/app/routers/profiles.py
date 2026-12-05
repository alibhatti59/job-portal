from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import AppStatus, Application, Job, Role, User
from .applications import breakdown, weighted_score

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("/{user_id}")
def proof_profile(user_id: int, db: Session = Depends(get_db)):
    """Public page: only work that a company shortlisted/hired (identity already revealed)."""
    user = db.get(User, user_id)
    if not user or user.role != Role.student or not user.is_active:
        raise HTTPException(404, "Profile not found")
    apps = db.scalars(
        select(Application)
        .where(Application.student_id == user_id,
               Application.status.in_([AppStatus.shortlisted, AppStatus.hired]))
        .options(selectinload(Application.scores),
                 selectinload(Application.job).selectinload(Job.company),
                 selectinload(Application.job).selectinload(Job.criteria))
        .order_by(Application.created_at.desc())
    ).all()
    return {
        "name": user.name,
        "proofs": [{
            "job_title": a.job.title,
            "company": a.job.company.name,
            "score": weighted_score(a, a.job.criteria),
            "breakdown": [{"name": b["name"], "weight": b["weight"], "value": b["value"]}
                          for b in breakdown(a, a.job.criteria)],
            "status": a.status.value,
            "submission_text": a.submission_text,
            "submission_url": a.submission_url,
        } for a in apps],
    }
