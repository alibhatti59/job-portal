"""Fill the database with demo data for screenshots: python seed_demo.py"""
from sqlalchemy import select

from app.auth import hash_password
from app.database import Base, SessionLocal, engine
from app.models import (Application, Company, Criterion, Job, JobStatus, Role,
                        Score, User)

PASSWORD = "Demo12345!"
Base.metadata.create_all(bind=engine)
db = SessionLocal()

if db.scalar(select(User).where(User.email == "company@demo.com")):
    raise SystemExit("Demo data already exists.")


def user(name, email, role):
    u = User(name=name, email=email, role=role, password_hash=hash_password(PASSWORD))
    db.add(u)
    db.flush()
    return u


company_user = user("Maya Khan", "company@demo.com", Role.company)
company = Company(owner_id=company_user.id, name="Brightside Studio",
                  description="A small design and content studio.")
db.add(company)
db.flush()

job = Job(company_id=company.id, title="Junior Content Writer", job_type="internship",
          description="Help us write product pages and blog posts for clients.",
          task_brief="Write a 150-word product description for a reusable water bottle.",
          status=JobStatus.open,
          criteria=[Criterion(name="Clarity", weight=3), Criterion(name="Creativity", weight=2),
                    Criterion(name="Tone fit", weight=1)])
db.add(job)
db.flush()

students = [("Ayesha Noor", [5, 4, 4]), ("Bilal Ahmed", [3, 5, 3]), ("Hira Tariq", [4, 3, 5])]
for i, (name, vals) in enumerate(students):
    s = user(name, f"student{i + 1}@demo.com", Role.student)
    a = Application(job_id=job.id, student_id=s.id, alias=f"{i + 1}A{i + 7}F".upper()[:4],
                    submission_text=f"{name}'s sample: a bottle built for long days, made to be refilled.")
    db.add(a)
    db.flush()
    if i < 2:  # leave one unscored
        for c, v in zip(job.criteria, vals):
            a.scores.append(Score(criterion_id=c.id, value=v))

db.commit()
print(f"Demo data created. Logins: company@demo.com / student1@demo.com ... password {PASSWORD}")
