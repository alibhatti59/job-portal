"""Tiny schema upgrade: add new columns to tables that already exist.

`create_all` only creates missing tables, so databases created by an earlier
version (local SQLite or Neon) would lack the new columns.
"""
from sqlalchemy import inspect, text


def ensure_columns(engine):
    ts = "TIMESTAMP WITH TIME ZONE" if engine.dialect.name == "postgresql" else "DATETIME"
    additions = [
        ("applications", "decided_at", ts),
        ("scores", "comment", "TEXT"),
    ]
    insp = inspect(engine)
    tables = set(insp.get_table_names())
    with engine.begin() as conn:
        for table, column, ddl in additions:
            if table in tables and column not in {c["name"] for c in insp.get_columns(table)}:
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}"))
