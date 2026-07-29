"""FastAPI dependencies. Kept tiny so tests can override them cleanly."""
from __future__ import annotations

from fastapi import Request

from .model_registry import ModelRegistry


def get_registry(request: Request) -> ModelRegistry:
    return request.app.state.registry
