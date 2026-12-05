import os
import tempfile

# Use a throwaway database for tests (must be set before the app is imported)
_db = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_db}"
os.environ["SECRET_KEY"] = "test-secret"

from fastapi.testclient import TestClient  # noqa: E402

from app.auth import hash_password  # noqa: E402
from app.database import SessionLocal  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Role, User  # noqa: E402

client = TestClient(app)


def register(name, email, role, company_name=None):
    body = {"name": name, "email": email, "password": "password123", "role": role}
    if company_name:
        body["company_name"] = company_name
    r = client.post("/auth/register", json=body)
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_full_blind_review_flow():
    company = register("Cara", "cara@acme.com", "company", "Acme")
    student = register("Sam Student", "sam@mail.com", "student")
    other = register("Olive Other", "olive@mail.com", "student")

    # admin created directly in the DB
    with SessionLocal() as db:
        db.add(User(name="Admin", email="admin@x.com", role=Role.admin,
                    password_hash=hash_password("password123")))
        db.commit()
    token = client.post("/auth/login", data={"username": "admin@x.com",
                                             "password": "password123"}).json()["access_token"]
    admin = {"Authorization": f"Bearer {token}"}

    # company posts a job; it is hidden until approved
    job = client.post("/jobs", headers=company, json={
        "title": "Junior copywriter", "description": "Write great product copy for us.",
        "task_brief": "Write a 150 word product description for a water bottle.",
        "criteria": [{"name": "Clarity", "weight": 3}, {"name": "Creativity", "weight": 2}],
    }).json()
    assert client.get("/jobs").json()["total"] == 0
    assert client.patch(f"/admin/jobs/{job['id']}/status", headers=admin,
                        json={"status": "open"}).status_code == 200
    assert client.get("/jobs").json()["total"] == 1

    # students apply once only; companies cannot apply
    work = {"submission_text": "A bottle that keeps water cold for twenty four hours, always."}
    r = client.post(f"/jobs/{job['id']}/apply", headers=student, json=work)
    assert r.status_code == 201
    app_id = r.json()["id"]
    assert client.post(f"/jobs/{job['id']}/apply", headers=student, json=work).status_code == 409
    assert client.post(f"/jobs/{job['id']}/apply", headers=company, json=work).status_code == 403
    client.post(f"/jobs/{job['id']}/apply", headers=other, json=work)

    # blind review: no identity in the response
    review = client.get(f"/jobs/{job['id']}/applications", headers=company).json()
    first = review["applications"][0]
    assert "student" not in first and first["score"] is None
    crit = review["criteria"]

    # cannot shortlist before scoring
    assert client.patch(f"/applications/{app_id}/shortlist", headers=company).status_code == 409

    # score and rank
    client.post(f"/applications/{app_id}/score", headers=company, json={"scores": [
        {"criterion_id": crit[0]["id"], "value": 5}, {"criterion_id": crit[1]["id"], "value": 4}]})
    ranked = client.get(f"/jobs/{job['id']}/applications", headers=company).json()["applications"]
    assert ranked[0]["id"] == app_id and ranked[0]["score"] == 4.6  # (5*3+4*2)/5

    # shortlisting reveals identity
    r = client.patch(f"/applications/{app_id}/shortlist", headers=company).json()
    assert r["student"]["name"] == "Sam Student"

    # rejection requires feedback
    other_id = [a for a in ranked if a["id"] != app_id][0]["id"]
    assert client.patch(f"/applications/{other_id}/reject", headers=company,
                        json={"feedback": "short"}).status_code == 422
    assert client.patch(f"/applications/{other_id}/reject", headers=company,
                        json={"feedback": "Needs more detail about materials."}).status_code == 200
    mine = client.get("/applications/mine", headers=other).json()
    assert mine[0]["status"] == "rejected" and "materials" in mine[0]["feedback"]

    # hire and public profile
    assert client.patch(f"/applications/{app_id}/hire", headers=company).status_code == 200
    uid = client.get("/auth/me", headers=student).json()["id"]
    profile = client.get(f"/profiles/{uid}").json()
    assert profile["proofs"][0]["score"] == 4.6


def test_auth_rules():
    assert client.get("/auth/me").status_code == 401
    r = client.post("/auth/register", json={"name": "A", "email": "bad", "password": "x",
                                            "role": "student"})
    assert r.status_code == 422
    assert client.post("/auth/login", data={"username": "no@one.com",
                                            "password": "whatever1"}).status_code == 401


def _admin_headers():
    from sqlalchemy import select
    with SessionLocal() as db:
        if not db.scalar(select(User).where(User.email == "admin@x.com")):
            db.add(User(name="Admin", email="admin@x.com", role=Role.admin,
                        password_hash=hash_password("password123")))
            db.commit()
    token = client.post("/auth/login", data={"username": "admin@x.com",
                                             "password": "password123"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_redaction_comments_and_response_stats():
    from app.redact import redact

    # unit: identifying details are hidden, dates and plain words are not
    text, hidden = redact("I am Rita Rao, mail rita@mail.com, call +92 300 1234567, 2026-12-02",
                          "Rita Rao")
    assert "rita@mail.com" not in text and "1234567" not in text and "Rita" not in text
    assert "2026-12-02" in text and hidden >= 4

    admin = _admin_headers()
    company = register("Dana", "dana@acme.com", "company", "Dana Co")
    student = register("Rita Rao", "rita@mail.com", "student")
    job = client.post("/jobs", headers=company, json={
        "title": "Brand copywriter", "description": "Write short copy for our new products.",
        "task_brief": "Write a 150 word pitch for a reusable water bottle.",
        "criteria": [{"name": "Clarity", "weight": 3}, {"name": "Tone", "weight": 1}],
    }).json()
    client.patch(f"/admin/jobs/{job['id']}/status", headers=admin, json={"status": "open"})

    work = {"submission_text": "I am Rita Rao, mail rita@mail.com. Here is my pitch for the bottle: "
                               "cold for a day, hot for twelve hours, and built to last."}
    app_id = client.post(f"/jobs/{job['id']}/apply", headers=student, json=work).json()["id"]

    # blind review hides the identifying details
    review = client.get(f"/jobs/{job['id']}/applications", headers=company).json()
    item = review["applications"][0]
    assert "Rita" not in item["submission_text"] and "rita@mail.com" not in item["submission_text"]
    assert item["redactions"] >= 2

    # nobody has been answered yet: 0% response rate, one applicant
    mine = client.get("/jobs/mine", headers=company).json()
    assert mine[0]["applicant_count"] == 1 and mine[0]["response_rate"] == 0

    # per-criterion comments are saved, then identity is revealed on shortlist
    crit = review["criteria"]
    client.post(f"/applications/{app_id}/score", headers=company, json={"scores": [
        {"criterion_id": crit[0]["id"], "value": 5, "comment": "Clear and punchy"},
        {"criterion_id": crit[1]["id"], "value": 5}]})
    shortlisted = client.patch(f"/applications/{app_id}/shortlist", headers=company).json()
    assert "rita@mail.com" in shortlisted["submission_text"]
    assert shortlisted["comments"]["Clarity"] == "Clear and punchy"

    # the company is now 100% responsive and the public list shows it
    listed = client.get("/jobs").json()["items"]
    mine_listed = [j for j in listed if j["id"] == job["id"]][0]
    assert mine_listed["response_rate"] == 100 and mine_listed["avg_response_days"] is not None

    # the student sees the score breakdown with the comment once decided
    row = client.get("/applications/mine", headers=student).json()[0]
    assert row["score"] == 5.0
    assert row["breakdown"][0]["name"] == "Clarity" and row["breakdown"][0]["comment"] == "Clear and punchy"

    # public home page numbers
    stats = client.get("/stats").json()
    assert stats["jobs_open"] >= 1 and stats["applications"] >= 1
