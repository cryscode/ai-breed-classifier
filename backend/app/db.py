"""Database layer — Phase 2 (cross-device history) scaffold.

Phase 1 history is device-local in the browser (IndexedDB); the frontend does
not call these endpoints yet. This module exists so accounts + cross-device sync
can be added later without a schema rewrite: the ``scans`` table is keyed by a
NULLABLE ``user_id`` (anonymous today), and a ``users`` table is stubbed for a
future magic-link / OAuth layer.

Nothing here loads TensorFlow, and the tables are created lazily so the core
prediction service runs even if the DB is unavailable.
"""
from __future__ import annotations

import datetime as dt
import uuid
from collections.abc import Iterator

from sqlalchemy import ForeignKey, String, Text, create_engine
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    Session,
    mapped_column,
    relationship,
    sessionmaker,
)

from .config import get_settings


def _utcnow() -> dt.datetime:
    return dt.datetime.now(dt.timezone.utc)


class Base(DeclarativeBase):
    pass


class User(Base):
    """Future accounts. Unused in Phase 1 — present so scans.user_id can point here."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str | None] = mapped_column(String(320), unique=True, nullable=True)
    created_at: Mapped[dt.datetime] = mapped_column(default=_utcnow)

    scans: Mapped[list["Scan"]] = relationship(back_populates="user")


class Scan(Base):
    """A saved prediction. ``user_id`` is null for anonymous/device-local scans."""

    __tablename__ = "scans"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)

    species: Mapped[str] = mapped_column(String(8))
    top_breed: Mapped[str] = mapped_column(String(64))
    top_confidence: Mapped[float] = mapped_column()
    low_confidence: Mapped[bool] = mapped_column(default=False)
    purebred_label: Mapped[str] = mapped_column(String(32))
    purebred_confidence: Mapped[float] = mapped_column()

    # Full prediction + (optional) thumbnail data URI, stored as JSON text so the
    # shape can evolve without migrations during the prototype phase.
    predictions_json: Mapped[str] = mapped_column(Text)
    thumbnail_data_uri: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[dt.datetime] = mapped_column(default=_utcnow, index=True)

    user: Mapped["User | None"] = relationship(back_populates="scans")


_engine = None
_SessionLocal: sessionmaker[Session] | None = None


def _init_engine() -> None:
    global _engine, _SessionLocal
    if _engine is not None:
        return
    settings = get_settings()
    url = settings.database_url
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    if url.startswith("sqlite:///"):
        # Ensure the parent dir exists for file-based SQLite.
        from pathlib import Path

        db_path = url.replace("sqlite:///", "", 1)
        Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    _engine = create_engine(url, connect_args=connect_args, future=True)
    _SessionLocal = sessionmaker(bind=_engine, autoflush=False, expire_on_commit=False)


def init_db() -> None:
    _init_engine()
    assert _engine is not None
    Base.metadata.create_all(_engine)


def get_session() -> Iterator[Session]:
    _init_engine()
    assert _SessionLocal is not None
    session = _SessionLocal()
    try:
        yield session
    finally:
        session.close()
