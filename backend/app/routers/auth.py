from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import (create_token, get_current_user, hash_password,
                    verify_password)
from ..database import get_db
from ..models import Company, Role, User
from ..schemas import RegisterIn, TokenOut, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    if data.role == "company" and not data.company_name:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY,
                            "company_name is required for company accounts")

    user = User(name=data.name, email=email,
                password_hash=hash_password(data.password), role=Role(data.role))
    db.add(user)
    db.flush()
    if user.role == Role.company:
        db.add(Company(owner_id=user.id, name=data.company_name))
    db.commit()
    return TokenOut(access_token=create_token(user), user=user)


@router.post("/login", response_model=TokenOut)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == form.username.lower()))
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Wrong email or password")
    return TokenOut(access_token=create_token(user), user=user)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user