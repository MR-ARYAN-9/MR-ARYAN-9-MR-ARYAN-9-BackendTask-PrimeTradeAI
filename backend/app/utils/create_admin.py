from getpass import getpass

from app.core.security import get_password_hash
from app.database.session import SessionLocal
from app.models.user import User, UserRole
from app.services.user_service import get_user_by_email


def main() -> None:
    name = input("Admin name: ").strip()
    email = input("Admin email: ").strip().lower()
    password = getpass("Admin password: ")

    with SessionLocal() as db:
        existing_user = get_user_by_email(db, email)
        if existing_user:
            existing_user.role = UserRole.ADMIN
            db.add(existing_user)
            db.commit()
            print("Existing user promoted to admin.")
            return

        admin = User(
            name=name,
            email=email,
            hashed_password=get_password_hash(password),
            role=UserRole.ADMIN,
        )
        db.add(admin)
        db.commit()
        print("Admin user created.")


if __name__ == "__main__":
    main()
