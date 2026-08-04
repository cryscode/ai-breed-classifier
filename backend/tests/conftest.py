"""Shared test fixtures.

The CNN is mocked: we load a *real* ModelRegistry (labels, Stage-2 params, and
health data are lightweight, no TensorFlow) and override ``predict_proba`` to
return canned probability vectors. This exercises the real inference, purebred,
and health-lookup code paths without TensorFlow or the ~92MB model files.
"""
from __future__ import annotations

import os
import tempfile

import numpy as np
import pytest

# Route the Phase-2 scans DB to a throwaway sqlite file and skip model warmup
# before the app / settings are imported.
_TMP_DB = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_TMP_DB}"
os.environ["SKIP_MODEL_WARMUP"] = "1"

from app.config import get_settings  # noqa: E402
from app.deps import get_registry  # noqa: E402
from app.main import create_app  # noqa: E402
from app.model_registry import ModelRegistry  # noqa: E402


def _peaked_vector(labels: list[str], top_breed: str, top_p: float) -> np.ndarray:
    """A probability vector peaked on one breed, remainder spread evenly."""
    vec = np.full(len(labels), (1.0 - top_p) / (len(labels) - 1), dtype=np.float64)
    vec[labels.index(top_breed)] = top_p
    return vec


@pytest.fixture
def registry() -> ModelRegistry:
    reg = ModelRegistry.load(get_settings())

    dog_labels = reg.labels("dog")
    cat_labels = reg.labels("cat")

    canned = {
        # High-confidence purebred dog
        ("dog", "confident"): _peaked_vector(dog_labels, "golden_retriever", 0.91),
        # Low-confidence / ambiguous dog (below 0.50 threshold)
        ("dog", "uncertain"): _peaked_vector(dog_labels, "golden_retriever", 0.22),
        # Mid-confidence dog (>=0.50 but < purebred 0.60 -> likely mixed)
        ("dog", "mixed"): _peaked_vector(dog_labels, "beagle", 0.55),
        # High-confidence cat
        ("cat", "confident"): _peaked_vector(cat_labels, "siamese", 0.96),
    }
    reg._canned = canned  # type: ignore[attr-defined]
    reg._mode = "confident"  # type: ignore[attr-defined]

    def fake_predict_proba(species: str, image_bytes: bytes) -> np.ndarray:
        return reg._canned[(species, reg._mode)]  # type: ignore[attr-defined]

    reg.predict_proba = fake_predict_proba  # type: ignore[assignment]
    return reg


@pytest.fixture
def client(registry):
    from fastapi.testclient import TestClient

    app = create_app()
    app.dependency_overrides[get_registry] = lambda: registry
    with TestClient(app) as c:
        c._registry = registry  # let tests flip prediction mode  # type: ignore[attr-defined]
        yield c
