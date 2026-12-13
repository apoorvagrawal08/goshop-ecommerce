import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./ecommerce.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg2://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_schema_columns(target_engine=engine):
    """Idempotently add newer columns to existing tables without Alembic."""
    inspector = inspect(target_engine)
    existing_tables = set(inspector.get_table_names())
    dialect = target_engine.dialect.name

    datetime_sql = "TIMESTAMP WITH TIME ZONE" if dialect == "postgresql" else "DATETIME"
    bool_false_sql = "BOOLEAN DEFAULT FALSE" if dialect == "postgresql" else "BOOLEAN DEFAULT 0"

    migrations = {
        "products": [
            ("category", "VARCHAR(100) NOT NULL DEFAULT 'General'"),
            ("image_url", "TEXT"),
            ("rating", "DOUBLE PRECISION DEFAULT 4.5" if dialect == "postgresql" else "FLOAT DEFAULT 4.5"),
            ("featured", bool_false_sql),
            ("created_at", datetime_sql),
        ],
        "users": [
            ("full_name", "VARCHAR(150)"),
        ],
        "orders": [
            ("status", "VARCHAR(50) NOT NULL DEFAULT 'Confirmed'"),
            ("shipping_name", "VARCHAR(150)"),
            ("shipping_address", "TEXT"),
            ("shipping_city", "VARCHAR(100)"),
            ("shipping_postal_code", "VARCHAR(30)"),
            ("shipping_phone", "VARCHAR(40)"),
            ("payment_method", "VARCHAR(50) DEFAULT 'Card'"),
        ],
    }

    with target_engine.begin() as conn:
        for table, columns in migrations.items():
            if table not in existing_tables:
                continue
            current_cols = {col["name"] for col in inspector.get_columns(table)}
            for col_name, col_def in columns:
                if col_name not in current_cols:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col_name} {col_def}"))
