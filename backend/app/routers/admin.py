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

# ---------- stats and user management ----------
from sqlalchemy import func  # noqa: E402

from ..models import Application, User  # noqa: E402


@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    def count(model, *where):
        return db.scalar(select(func.count()).select_from(model).where(*where)) or 0

    return {
        "users": count(User),
        "students": count(User, User.role == Role.student),
        "companies": count(User, User.role == Role.company),
        "jobs_open": count(Job, Job.status == JobStatus.open),
        "jobs_pending": count(Job, Job.status == JobStatus.pending),
        "applications": count(Application),
    }


@router.get("/users")
def list_users(db: Session = Depends(get_db)):
    users = db.scalars(select(User).order_by(User.created_at.desc())).all()
    return [{"id": u.id, "name": u.name, "email": u.email,
             "role": u.role.value, "is_active": u.is_active} for u in users]


@router.patch("/users/{user_id}/active")
def set_active(user_id: int, active: bool, db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "User not found")
    if user.role == Role.admin:
        raise HTTPException(403, "Admin accounts cannot be deactivated here")
    user.is_active = active
    db.commit()
    return {"id": user.id, "is_active": user.is_active}
