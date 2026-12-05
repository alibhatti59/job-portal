"""Fill the database with demo data for screenshots and the demo logins: python seed_demo.py"""
from sqlalchemy import select

from app.auth import hash_password
from app.database import Base, SessionLocal, engine
from app.migrate import ensure_columns
from app.models import (AppStatus, Application, Company, Criterion, Job, JobStatus, Role,
                        Score, User, now)

PASSWORD = "Demo12345!"
Base.metadata.create_all(bind=engine)
ensure_columns(engine)
db = SessionLocal()

if db.scalar(select(User).where(User.email == "company@demo.com")):
    raise SystemExit("Demo data already exists.")


def user(name, email, role):
    u = User(name=name, email=email, role=role, password_hash=hash_password(PASSWORD))
    db.add(u)
    db.flush()
    return u


def company_for(owner, name, description):
    c = Company(owner_id=owner.id, name=name, description=description)
    db.add(c)
    db.flush()
    return c


def job_for(company, title, job_type, location, description, task, criteria):
    j = Job(company_id=company.id, title=title, job_type=job_type, location=location,
            description=description, task_brief=task, status=JobStatus.open,
            criteria=[Criterion(name=n, weight=w) for n, w in criteria])
    db.add(j)
    db.flush()
    return j


maya = user("Maya Khan", "company@demo.com", Role.company)
studio = company_for(maya, "Brightside Studio", "A small design and content studio.")
writer = job_for(
    studio, "Junior Content Writer", "internship", "Remote",
    "Help us write product pages and blog posts for small business clients.",
    "Write a 150-word product description for a reusable water bottle. Include a headline.",
    [("Clarity", 3), ("Creativity", 2), ("Tone fit", 1)])

omar = user("Omar Sheikh", "company2@demo.com", Role.company)
labs = company_for(omar, "Pixel Labs", "A product team building tools for students.")
job_for(labs, "Frontend React Developer", "part-time", "Lahore",
        "Build responsive interfaces with React and Tailwind CSS and connect them to REST APIs.",
        "Build a responsive pricing card component with three plans and explain how it adapts on mobile.",
        [("Code quality", 4), ("Responsiveness", 3), ("Design sense", 2)])
job_for(labs, "AI Engineer Role", "full-time", "Remote",
        "Build practical AI features such as chatbots and document search with Python.",
        "Design a rule-based chatbot for a pizza shop. Describe its flow and how it handles unknown input.",
        [("Problem solving", 5), ("Clarity", 3)])

# (name, scores, comments, status, feedback, text)
students = [
    ("Ayesha Noor", [5, 4, 4],
     ["Opens with a hook and stays simple", "Fresh angle on refills", "Friendly and on brand"],
     AppStatus.shortlisted, None,
     "Headline: Refill the day. A bottle built for long mornings and longer adventures. "
     "It keeps drinks cold for 24 hours, fits every cup holder, and never leaks. Pick it up, fill it up, go."),
    ("Bilal Ahmed", [3, 5, 3],
     ["Good ideas, but the main benefit comes late", "Playful and memorable", "Slightly too casual"],
     AppStatus.rejected,
     "Great creativity. Next time lead with the main benefit in the first sentence and keep the tone closer to the brand.",
     "Meet Buddy, the bottle that follows you everywhere. Questions? Write to bilal@example.com or call +92 300 1234567. "
     "Buddy keeps water cold, looks great and never judges how much you drink."),
    ("Hira Tariq", None, None, AppStatus.submitted, None,
     "A sturdy stainless steel bottle for school, gym and travel. Double wall insulation, a wide mouth for ice, "
     "and a lid that stays put in your bag."),
]
for i, (name, vals, comments, status, feedback, text) in enumerate(students):
    s = user(name, f"student{i + 1}@demo.com", Role.student)
    a = Application(job_id=writer.id, student_id=s.id, alias=["A7F3", "C91D", "E42B"][i],
                    submission_text=text, status=status, feedback=feedback)
    if status != AppStatus.submitted:
        a.decided_at = now()
    if status == AppStatus.shortlisted:
        a.identity_revealed = True
    db.add(a)
    db.flush()
    if vals:
        for c, v, note in zip(writer.criteria, vals, comments):
            a.scores.append(Score(criterion_id=c.id, value=v, comment=note))

db.commit()
print(f"Demo data created. Logins: company@demo.com, student1@demo.com, student2@demo.com ... password {PASSWORD}")
