"""All SQLite code lives here."""
import sqlite3
from contextlib import closing
from pathlib import Path

BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / "team.db"


def connect():
    connection = sqlite3.connect(DB_PATH, timeout=5)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    """Create and fill the table only if it does not exist yet."""
    with closing(connect()) as db:
        found = db.execute("SELECT 1 FROM sqlite_master WHERE name = 'members'").fetchone()
        if not found:
            db.executescript((BASE_DIR / "schema.sql").read_text(encoding="utf-8"))


def to_dict(row):
    return {**dict(row), "available": bool(row["available"])}


def get_members():
    with closing(connect()) as db:
        return [to_dict(row) for row in db.execute("SELECT * FROM members ORDER BY id")]


def set_availability(member_id, available):
    """Return the updated member, or None if the ID does not exist."""
    with closing(connect()) as db, db:  # the second "db" commits the change
        db.execute("UPDATE members SET available = ? WHERE id = ?", (int(available), member_id))
        row = db.execute("SELECT * FROM members WHERE id = ?", (member_id,)).fetchone()
        return to_dict(row) if row else None
