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
