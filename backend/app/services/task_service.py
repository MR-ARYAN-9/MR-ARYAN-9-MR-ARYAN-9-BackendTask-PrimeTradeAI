from fastapi import HTTPException, status
from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.models.task import Task
from app.models.user import User, UserRole
from app.schemas.task import TaskCreate, TaskUpdate


def list_tasks(
    db: Session,
    current_user: User,
    search: str | None = None,
    completed: bool | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[Task]:
    query: Select[tuple[Task]] = select(Task).order_by(Task.created_at.desc())

    if current_user.role != UserRole.ADMIN:
        query = query.where(Task.owner_id == current_user.id)
    if completed is not None:
        query = query.where(Task.completed == completed)
    if search:
        query = query.where(Task.title.ilike(f"%{search}%"))

    return list(db.scalars(query.offset(skip).limit(limit)).all())


def create_task(db: Session, payload: TaskCreate, owner: User) -> Task:
    task = Task(
        title=payload.title.strip(),
        description=payload.description,
        completed=payload.completed,
        owner_id=owner.id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def get_accessible_task(db: Session, task_id: int, current_user: User) -> Task:
    task = db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found.")
    if current_user.role != UserRole.ADMIN and task.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this task.",
        )
    return task


def update_task(db: Session, task_id: int, payload: TaskUpdate, current_user: User) -> Task:
    task = get_accessible_task(db, task_id, current_user)
    update_data = payload.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(task, field, value)

    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task_id: int, current_user: User) -> None:
    task = get_accessible_task(db, task_id, current_user)
    db.delete(task)
    db.commit()
