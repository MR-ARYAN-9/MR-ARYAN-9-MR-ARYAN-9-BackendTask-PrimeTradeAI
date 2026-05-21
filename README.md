# Task Management System

A secure full-stack task management project built for a backend internship assignment. The focus is the FastAPI backend: JWT authentication, role based access control, SQLAlchemy models, validation, clean routing, and API documentation. A small React frontend is included to prove the APIs work end to end.

## Tech Stack

Backend:
- FastAPI
- SQLAlchemy
- PostgreSQL for deployment, SQLite fallback for quick local testing
- Pydantic validation
- JWT authentication
- Passlib bcrypt password hashing
- Pytest

Frontend:
- React + Vite
- Axios
- Tailwind CSS

## Project Structure

```text
backend/
  app/
    api/v1/endpoints/   # Versioned route handlers
    core/               # Settings and security helpers
    database/           # SQLAlchemy engine and session
    models/             # Database tables
    schemas/            # Request/response validation
    services/           # Business logic
    utils/              # Dependencies and admin utility
    main.py
  tests/
frontend/
  src/
    api/
    components/
    pages/
postman/
docker-compose.yml
```

## Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

FastAPI docs:
- Swagger: `http://localhost:8000/docs`
- Redoc: `http://localhost:8000/redoc`
- Health check: `http://localhost:8000/health`

The default config uses SQLite so the project can be reviewed quickly. For PostgreSQL, set `DATABASE_URL` in `backend/.env`:

```env
DATABASE_URL=postgresql://task_user:task_password@localhost:5432/task_manager
```

## Docker Setup

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

This starts PostgreSQL and the FastAPI backend.

## Create an Admin User

Public registration always creates a normal user. This avoids exposing admin role creation from the frontend.

```bash
cd backend
source .venv/bin/activate
python -m app.utils.create_admin
```

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Endpoints

Auth:

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Register a user |
| POST | `/api/v1/auth/login` | Login and receive JWT |
| GET | `/api/v1/auth/me` | Get current user |

Tasks:

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/tasks` | List current user's tasks, admins see all accessible tasks |
| POST | `/api/v1/tasks` | Create a task |
| PUT | `/api/v1/tasks/{id}` | Update a task |
| DELETE | `/api/v1/tasks/{id}` | Delete a task |

Admin:

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/admin/users` | List all users |
| GET | `/api/v1/admin/tasks` | List all tasks |

## Security Features

- Passwords are hashed with bcrypt.
- JWT access tokens protect all private routes.
- Admin-only routes use a reusable dependency.
- Users can only update or delete their own tasks.
- Request bodies are validated with Pydantic.
- Secrets, database URL, and CORS origins are configured through environment variables.

## Bonus Features Included

- Pagination with `skip` and `limit`.
- Task search by title.
- Filter tasks by completion status.
- Docker Compose with PostgreSQL.
- Postman collection in `postman/task-manager.postman_collection.json`.
- Automated backend tests for auth, task access, and admin authorization.

## Run Tests

```bash
cd backend
source .venv/bin/activate
pytest
```

## Scalability Note

The backend is split by responsibility: routes handle HTTP concerns, services contain business logic, schemas validate external data, and models describe database structure. This makes it easier to add new modules such as notes, projects, comments, audit logs, or file uploads without changing the existing task code heavily.

For higher traffic, the next improvements would be:
- Alembic migrations instead of automatic table creation.
- Redis caching for frequently accessed admin dashboards.
- Background workers for notifications and reports.
- Centralized logging and request tracing.
- Load balancing multiple API containers behind a reverse proxy.

## Submission Checklist

- Backend APIs for authentication and CRUD are implemented.
- Role based access control is implemented.
- React frontend calls the backend APIs.
- Swagger documentation is available automatically.
- README includes setup, endpoints, architecture, and scalability notes.
- Docker and Postman files are included.
