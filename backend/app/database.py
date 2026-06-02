"""Database configuration: engine, session factory and declarative Base.

The connection string is read from the DATABASE_URL environment variable
(see .env.example). It falls back to a sensible local default so the app
runs out of the box with a standard local Postgres install.
"""

import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Load variables from a local .env file if present.
load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/crud_db",
)

# `future=True` opts into SQLAlchemy 2.0 style behaviour.
engine = create_engine(DATABASE_URL, echo=False, future=True, pool_pre_ping=True)

SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)

Base = declarative_base()


def get_db():
    """FastAPI dependency that yields a database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
