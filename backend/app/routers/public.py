from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AppStatus, Application, Job, JobStatus

router = APIRouter(tags=["public"])


@router.get("/stats")
def public_stats(db: Session = Depends(get_db)):
    """Numbers for the home page strip. No personal data."""
    def count(model, *where):
        return db.scalar(select(func.count()).select_from(model).where(*where)) or 0

    return {
        "jobs_open": count(Job, Job.status == JobStatus.open),
        "applications": count(Application),
        "feedback_sent": count(Application, Application.status == AppStatus.rejected,
                               Application.feedback.is_not(None)),
    }
