from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator

from datetime import datetime


class CriterionIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    weight: int = Field(ge=1, le=5)


class CriterionOut(CriterionIn):
    id: int
    model_config = {"from_attributes": True}


class JobCreate(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=20)
    job_type: Literal["internship", "full-time", "part-time", "contract", "gig"] = "internship"
    location: str = Field(default="Remote", max_length=100)
    task_brief: str = Field(min_length=30)
    criteria: list[CriterionIn] = Field(min_length=2, max_length=6)

    @field_validator("criteria")
    @classmethod
    def unique_names(cls, v):
        names = [c.name.strip().lower() for c in v]
        if len(names) != len(set(names)):
            raise ValueError("Rubric criteria names must be unique")
        return v


class JobOut(BaseModel):
    id: int
    title: str
    description: str
    job_type: str
    location: str
    task_brief: str
    status: str
    company_name: str
    created_at: datetime
    criteria: list[CriterionOut]
    # filled in by the jobs router (not database columns)
    applicant_count: int = 0
    response_rate: int | None = None        # % of this company's applicants who got a decision
    avg_response_days: float | None = None  # average days until a decision

    model_config = {"from_attributes": True}


class JobPage(BaseModel):
    items: list[JobOut]
    total: int
    page: int
    pages: int


class StatusIn(BaseModel):
    status: Literal["open", "closed"]


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    role: Literal["student", "company"]
    company_name: str | None = Field(default=None, max_length=150)

    @field_validator("name", "company_name")
    @classmethod
    def strip(cls, v):
        return v.strip() if v else v


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# ---------- applications ----------
class ApplyIn(BaseModel):
    submission_text: str = Field(min_length=30, max_length=10000)
    submission_url: str | None = Field(default=None, max_length=500)

    @field_validator("submission_url")
    @classmethod
    def check_url(cls, v):
        if not v:
            return None
        v = v.strip()
        if not v.startswith(("http://", "https://")):
            raise ValueError("Link must start with http:// or https://")
        return v


class ScoreItem(BaseModel):
    criterion_id: int
    value: int = Field(ge=1, le=5)
    comment: str | None = Field(default=None, max_length=500)


class ScoreIn(BaseModel):
    scores: list[ScoreItem] = Field(min_length=1)


class FeedbackIn(BaseModel):
    feedback: str = Field(min_length=10, max_length=2000)
