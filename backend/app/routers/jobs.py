import math

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from ..auth import require_roles
from ..database import get_db
from ..models import (AppStatus, Application, Company, Criterion, Job, JobStatus,
                      Role, User)
from ..schemas import JobCreate, JobOut, JobPage

router = APIRouter(prefix="/jobs", tags=["jobs"])


def my_company(db: Session, user: User) -> Company:
    company = db.scalar(select(Company).where(Company.owner_id == user.id))
    if not company:
        raise HTTPException(404, "Company profile not found")
    return company


def attach_stats(db: Session, jobs: list[Job]) -> list[Job]:
    """Add applicant counts and the company's responsiveness to each job (not stored in the DB)."""
    if not jobs:
        return jobs
    counts = dict(db.execute(
        select(Application.job_id, func.count()).where(
            Application.job_id.in_([j.id for j in jobs])).group_by(Application.job_id)).all())
    rows = db.execute(
        select(Job.company_id, Application.status, Application.created_at, Application.decided_at)
        .select_from(Job)
        .join(Application, Application.job_id == Job.id)
        .where(Job.company_id.in_({j.company_id for j in jobs}))).all()
    agg: dict[int, dict] = {}
    for company_id, status, created, decided in rows:
        a = agg.setdefault(company_id, {"total": 0, "decided": 0, "days": []})
        a["total"] += 1
        if status != AppStatus.submitted:
            a["decided"] += 1
            if decided and created:
                try:
                    a["days"].append(max(0.0, (decided - created).total_seconds()) / 86400)
                except TypeError:  # naive vs aware datetimes: skip this sample
                    pass
    for j in jobs:
        a = agg.get(j.company_id)
        j.applicant_count = counts.get(j.id, 0)
        j.response_rate = round(100 * a["decided"] / a["total"]) if a and a["total"] else None
        j.avg_response_days = (round(sum(a["days"]) / len(a["days"]), 1)
                               if a and a["days"] else None)
    return jobs


@router.get("", response_model=JobPage)
def list_jobs(
    q: str | None = None,
    job_type: str | None = None,
    location: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    stmt = select(Job).where(Job.status == JobStatus.open)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Job.title.ilike(like), Job.description.ilike(like)))
    if job_type:
        stmt = stmt.where(Job.job_type == job_type)
    if location:
        stmt = stmt.where(Job.location.ilike(f"%{location.strip()}%"))

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = db.scalars(
        stmt.options(selectinload(Job.criteria), selectinload(Job.company))
        .order_by(Job.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    attach_stats(db, list(items))
    return {"items": items, "total": total, "page": page,
            "pages": max(1, math.ceil(total / page_size))}


# must be declared before /{job_id}
@router.get("/mine", response_model=list[JobOut])
def my_jobs(user: User = Depends(require_roles(Role.company)), db: Session = Depends(get_db)):
    company = my_company(db, user)
    jobs = db.scalars(select(Job).where(Job.company_id == company.id)
                      .order_by(Job.created_at.desc())).all()
    return attach_stats(db, list(jobs))


@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job or job.status != JobStatus.open:
        raise HTTPException(404, "Job not found")
    attach_stats(db, [job])
    return job


@router.post("", response_model=JobOut, status_code=201)
def create_job(data: JobCreate, user: User = Depends(require_roles(Role.company)),
               db: Session = Depends(get_db)):
    company = my_company(db, user)
    job = Job(
        company_id=company.id,
        title=data.title.strip(),
        description=data.description.strip(),
        job_type=data.job_type,
        location=data.location.strip(),
        task_brief=data.task_brief.strip(),
        criteria=[Criterion(name=c.name.strip(), weight=c.weight) for c in data.criteria],
    )  # status defaults to "pending": an admin must approve it
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.patch("/{job_id}/close", response_model=JobOut)
def close_job(job_id: int, user: User = Depends(require_roles(Role.company)),
              db: Session = Depends(get_db)):
    company = my_company(db, user)
    job = db.get(Job, job_id)
    if not job or job.company_id != company.id:
        raise HTTPException(404, "Job not found")
    job.status = JobStatus.closed
    db.commit()
    db.refresh(job)
    return job