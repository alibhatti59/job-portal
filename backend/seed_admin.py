from getpass import getpass

from sqlalchemy import select

from app.auth import hash_password
from app.database import Base, SessionLocal, engine
from app.models import Role, User

Base.metadata.create_all(bind=engine)
db = SessionLocal()
email = input("Admin email: ").strip().lower()
if db.scalar(select(User).where(User.email == email)):
    print("That email already exists.")
else:
    db.add(User(name="Admin", email=email, role=Role.admin,
                password_hash=hash_password(getpass("Password (min 8 chars): "))))
    db.commit()
    print("Admin created.")