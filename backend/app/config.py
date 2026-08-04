"""Central configuration for the backend service.

Values can be overridden with environment variables (or a .env file) — see
.env.example. Paths default to the layout committed in this repo so the service
runs with zero config in local dev.
"""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/app/config.py -> backend/
BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="", extra="ignore")

    # --- Model / data locations -------------------------------------------------
    models_dir: Path = BACKEND_DIR / "models"
    health_data_dir: Path = BACKEND_DIR / "health_data"

    # --- Inference tuning -------------------------------------------------------
    # Below this top-1 softmax confidence we flag the result as uncertain and, in
    # the UI, warn "this may not be a clear photo of a <species>". Chosen at 0.50
    # because the CNNs are calibrated fairly high on in-distribution pets; a clean
    # breed photo almost always clears this, while off-topic/blurry uploads rarely
    # do. See README for the rationale and how to tune it.
    low_confidence_threshold: float = 0.50

    # Purebred proxy threshold used by the Stage-2 logistic regression (mirrors
    # the training notebook's 0.60 cutoff on top-1 confidence).
    purebred_threshold: float = 0.60

    # --- Upload validation ------------------------------------------------------
    max_upload_bytes: int = 10 * 1024 * 1024  # 10 MB
    allowed_content_types: tuple[str, ...] = (
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/heic",
        "image/heif",
    )

    # --- CORS -------------------------------------------------------------------
    # Comma-separated list of allowed origins for the browser frontend.
    cors_allow_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    # --- Phase 2 (accounts) scaffold --------------------------------------------
    # Local SQLite by default; swap for Postgres in production. The scans table is
    # keyed by a nullable user_id so anonymous scans work today and cross-device
    # sync can be layered on later without a schema rewrite.
    database_url: str = f"sqlite:///{BACKEND_DIR / 'data' / 'app.db'}"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_allow_origins.split(",") if o.strip()]

    @property
    def dog_model_path(self) -> Path:
        return self.models_dir / "dog" / "dog_model_final.keras"

    @property
    def cat_model_path(self) -> Path:
        return self.models_dir / "cat" / "cat_model_final.keras"


@lru_cache
def get_settings() -> Settings:
    return Settings()
