from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import require_roles
from ..database import get_db
from ..models import Job, JobStatus, Role, User
from ..schemas import JobOut, StatusIn

router = APIRouter(prefix="/admin", tags=["admin"],
                   dependencies=[Depends(require_roles(Role.admin))])


@router.get("/jobs/pending", response_model=list[JobOut])
def pending_jobs(db: Session = Depends(get_db)):
    return db.scalars(select(Job).where(Job.status == JobStatus.pending)
                      .order_by(Job.created_at)).all()


@router.patch("/jobs/{job_id}/status", response_model=JobOut)
def set_status(job_id: int, data: StatusIn, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    job.status = JobStatus(data.status)
    db.commit()
    db.refresh(job)
    return job