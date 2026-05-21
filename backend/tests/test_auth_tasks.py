from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.security import get_password_hash
from app.database.session import Base, get_db
from app.main import app
from app.models.user import User, UserRole


engine = create_engine("sqlite:///./test_task_manager.db", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def prepare_database() -> Generator[None, None, None]:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def register_user(email: str) -> dict:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Test User",
            "email": email,
            "password": "strongpass123",
        },
    )
    assert response.status_code == 201
    return response.json()


def create_admin(email: str) -> None:
    db = TestingSessionLocal()
    try:
        db.add(
            User(
                name="Admin User",
                email=email,
                hashed_password=get_password_hash("strongpass123"),
                role=UserRole.ADMIN,
            )
        )
        db.commit()
    finally:
        db.close()


def login(email: str) -> str:
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "strongpass123"},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def test_user_can_create_and_list_own_tasks() -> None:
    register_user("user@example.com")
    token = login("user@example.com")

    create_response = client.post(
        "/api/v1/tasks",
        json={"title": "Finish assignment", "description": "Backend and frontend", "completed": False},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert create_response.status_code == 201

    list_response = client.get("/api/v1/tasks", headers={"Authorization": f"Bearer {token}"})
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1


def test_admin_route_requires_admin_role() -> None:
    register_user("normal@example.com")
    token = login("normal@example.com")

    response = client.get("/api/v1/admin/users", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 403


def test_admin_can_view_users() -> None:
    create_admin("admin@example.com")
    token = login("admin@example.com")

    response = client.get("/api/v1/admin/users", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()[0]["email"] == "admin@example.com"
