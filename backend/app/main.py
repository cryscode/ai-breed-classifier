"""FastAPI application entrypoint.

Run locally:
    uvicorn app.main:app --reload --port 8000
"""
from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .db import init_db
from .model_registry import ModelRegistry
from .routers import health, predict, scans

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    logger.info("Loading model registry ...")
    app.state.registry = ModelRegistry.load(settings)

    # Warm up the CNNs at startup so the first user request isn't slow. Can be
    # skipped for fast local iteration with SKIP_MODEL_WARMUP=1 (models then load
    # lazily on the first /predict call).
    if os.environ.get("SKIP_MODEL_WARMUP") != "1":
        logger.info("Warming up CNN models (this loads ~180MB, takes a few seconds) ...")
        app.state.registry.warm_up()
        logger.info("Models ready.")
    else:
        logger.info("SKIP_MODEL_WARMUP=1 — models will load lazily on first request.")

    try:
        init_db()  # Phase 2 scaffold tables; non-fatal if it fails.
    except Exception as exc:  # noqa: BLE001
        logger.warning("Could not initialize scans DB (Phase 2 scaffold): %s", exc)

    yield
    # nothing to tear down


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Pawspect API",
        description="Predicts dog/cat breed, estimates purebred vs mixed, and serves "
        "breed health information. Not veterinary advice.",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        # Keep this reading from CORS_ALLOW_ORIGINS (see config.py) — do not
        # hardcode the localhost origins here. A deployed frontend lives on its
        # own domain, and a hardcoded list silently blocks every request from
        # it. Local dev is unaffected either way: the setting already defaults
        # to http://localhost:3000,http://127.0.0.1:3000.
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(predict.router)
    app.include_router(health.router)
    app.include_router(scans.router)

    # Exposed at two paths on purpose. Google Front End swallows the exact path
    # /healthz on *.run.app and returns its own 404 without ever forwarding to
    # the container, so the Cloud Run deployment needs a path Google doesn't
    # reserve. /healthz stays for local dev and the docker-compose healthcheck.
    @app.get("/healthz", tags=["meta"])
    @app.get("/api/healthz", tags=["meta"])
    def healthz() -> dict:
        registry = getattr(app.state, "registry", None)
        loaded = list(registry._models.keys()) if registry else []  # noqa: SLF001
        return {"status": "ok", "models_loaded": loaded}

    return app


app = create_app()
