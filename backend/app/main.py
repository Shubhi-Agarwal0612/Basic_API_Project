"""FastAPI application entry point.

Exposes a small REST API over the `items` table:

    GET    /api/items            list (supports ?search=&skip=&limit=)
    GET    /api/items/{id}       retrieve one
    POST   /api/items            create
    PUT    /api/items/{id}       update
    DELETE /api/items/{id}       delete

Interactive docs are available at /docs once the server is running.
"""

import os
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud, models, schemas
from .database import engine, get_db

load_dotenv()

# Create tables on startup (fine for demos/small apps; use Alembic in prod).
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FastAPI Postgres CRUD API",
    version="1.0.0",
    description="A simple CRUD API backed by PostgreSQL.",
)

# CORS: allow the static frontend to call the API from the browser.
# Restrict ALLOWED_ORIGINS in production via the environment variable.
origins = os.getenv("ALLOWED_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["health"])
def root():
    return {"status": "ok", "message": "CRUD API is running", "docs": "/docs"}


@app.get("/api/items", response_model=List[schemas.ItemOut], tags=["items"])
def list_items(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return crud.get_items(db, skip=skip, limit=limit, search=search)


@app.get("/api/items/{item_id}", response_model=schemas.ItemOut, tags=["items"])
def read_item(item_id: int, db: Session = Depends(get_db)):
    item = crud.get_item(db, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@app.post(
    "/api/items",
    response_model=schemas.ItemOut,
    status_code=201,
    tags=["items"],
)
def create_item(item: schemas.ItemCreate, db: Session = Depends(get_db)):
    return crud.create_item(db, item)


@app.put("/api/items/{item_id}", response_model=schemas.ItemOut, tags=["items"])
def update_item(
    item_id: int, item: schemas.ItemUpdate, db: Session = Depends(get_db)
):
    updated = crud.update_item(db, item_id, item)
    if updated is None:
        raise HTTPException(status_code=404, detail="Item not found")
    return updated


@app.delete("/api/items/{item_id}", status_code=204, tags=["items"])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    deleted = crud.delete_item(db, item_id)
    if deleted is None:
        raise HTTPException(status_code=404, detail="Item not found")
    return None
