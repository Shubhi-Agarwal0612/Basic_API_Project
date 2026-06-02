# Ledger — FastAPI + PostgreSQL CRUD App

A small but complete full-stack CRUD application:

- **Frontend** — vanilla HTML/CSS/JS with a login screen and a dashboard that lets you **create, view, update, search and delete** items.
- **API** — [FastAPI](https://fastapi.tiangolo.com/) with SQLAlchemy ORM and Pydantic validation.
- **Database** — [PostgreSQL](https://www.postgresql.org/).

> **Note on authentication:** there is no real auth yet. The login page accepts any username and simply stores it in the browser session. The structure is in place so you can add a real auth flow later.

---

## Project structure

```
fastapi-postgres-crud/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI app, CORS, routes
│   │   ├── database.py      # SQLAlchemy engine/session/Base
│   │   ├── models.py        # ORM model (Item)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── crud.py          # Database operations
│   ├── seed.py              # Optional: insert sample data
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── index.html           # Login page
│   ├── dashboard.html       # CRUD dashboard
│   ├── css/styles.css
│   └── js/
│       ├── config.js        # API base URL
│       ├── login.js
│       └── dashboard.js
├── docker-compose.yml       # Postgres + API in one command
├── .gitignore
├── LICENSE
└── README.md
```

---

## API endpoints

| Method | Path                | Description                          |
|--------|---------------------|--------------------------------------|
| GET    | `/api/items`        | List items (`?search=&skip=&limit=`) |
| GET    | `/api/items/{id}`   | Get one item                         |
| POST   | `/api/items`        | Create an item                       |
| PUT    | `/api/items/{id}`   | Update an item                       |
| DELETE | `/api/items/{id}`   | Delete an item                       |

Interactive Swagger docs are served at **http://localhost:8000/docs**.

---

## Option A — Run with Docker (easiest)

Requires Docker and Docker Compose.

```bash
docker compose up --build
```

This starts PostgreSQL and the API. The API will be available at
`http://localhost:8000`. Then open the frontend (see "Serving the frontend"
below).

To insert sample data:

```bash
docker compose exec api python seed.py
```

---

## Option B — Run locally (without Docker)

### 1. Start PostgreSQL

Make sure PostgreSQL is running and create a database:

```sql
CREATE DATABASE crud_db;
```

### 2. Configure and run the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # then edit DATABASE_URL if needed
python seed.py                   # optional: sample data
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000` and creates the `items` table
automatically on startup.

### 3. Serve the frontend

The frontend is plain static files. Serve them from the `frontend/` folder:

```bash
cd frontend
python -m http.server 5500
```

Then open **http://localhost:5500** in your browser. (Using VS Code's "Live
Server" extension works too.)

> If your API does not run on `localhost:8000`, update `API_BASE` in
> `frontend/js/config.js`.

---

## Configuration

Backend configuration is read from environment variables (see
`backend/.env.example`):

| Variable          | Default                                               | Description                       |
|-------------------|-------------------------------------------------------|-----------------------------------|
| `DATABASE_URL`    | `postgresql://postgres:postgres@localhost:5432/crud_db` | PostgreSQL connection string    |
| `ALLOWED_ORIGINS` | `*`                                                   | Comma-separated CORS origins      |

---

## Adapting to your own data

The app manages a generic `Item` (name, category, quantity, price,
description). To model your own domain, edit `backend/app/models.py` and
`backend/app/schemas.py`, then adjust the form fields and table columns in
`frontend/dashboard.html` and `frontend/js/dashboard.js`.

---

## Notes & next steps

- Tables are auto-created on startup for simplicity. For production, use a
  migration tool such as [Alembic](https://alembic.sqlalchemy.org/).
- Add real authentication (e.g. JWT) by introducing a login endpoint and
  protecting the routes with a dependency.
- Restrict `ALLOWED_ORIGINS` before deploying.

---

## License

Released under the [MIT License](LICENSE).
