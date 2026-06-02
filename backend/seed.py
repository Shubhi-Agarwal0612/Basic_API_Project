"""Populate the database with a few sample items.

Run from the backend/ directory after configuring DATABASE_URL:

    python seed.py
"""

from app.database import SessionLocal, engine
from app import models

SAMPLE_ITEMS = [
    {"name": "Wireless Mouse", "category": "Electronics", "quantity": 40, "price": 799.0, "description": "Ergonomic 2.4GHz wireless mouse."},
    {"name": "Mechanical Keyboard", "category": "Electronics", "quantity": 25, "price": 3499.0, "description": "Hot-swappable, brown switches."},
    {"name": "Notebook A5", "category": "Stationery", "quantity": 120, "price": 149.0, "description": "Dotted, 200 pages."},
    {"name": "Desk Lamp", "category": "Home", "quantity": 18, "price": 1299.0, "description": "LED, adjustable colour temperature."},
    {"name": "Water Bottle", "category": "Lifestyle", "quantity": 60, "price": 599.0, "description": "1L insulated stainless steel."},
]


def main():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existing = db.query(models.Item).count()
        if existing:
            print(f"Database already has {existing} item(s); skipping seed.")
            return
        db.add_all(models.Item(**data) for data in SAMPLE_ITEMS)
        db.commit()
        print(f"Inserted {len(SAMPLE_ITEMS)} sample items.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
