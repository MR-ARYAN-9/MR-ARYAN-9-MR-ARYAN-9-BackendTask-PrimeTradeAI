from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskRead
from app.schemas.user import UserRead
from app.utils.dependencies import require_admin


router = APIRouter()


@router.get("/users", response_model=list[UserRead])
def list_users(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    query = select(User).order_by(User.created_at.desc()).offset(skip).limit(limit)
    return list(db.scalars(query).all())


@router.get("/tasks", response_model=list[TaskRead])
def list_all_tasks(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    query = select(Task).order_by(Task.created_at.desc()).offset(skip).limit(limit)
    return list(db.scalars(query).all())
