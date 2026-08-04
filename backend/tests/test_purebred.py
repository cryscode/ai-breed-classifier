"""Tests for the Stage-2 purebred estimator (pure-numpy logistic)."""
from __future__ import annotations

import numpy as np

from app.purebred import PurebredModel


def _identity_model(threshold=0.60) -> PurebredModel:
    # scaler = identity, coef weights top-1 heavily -> higher top-1 => more purebred
    return PurebredModel(
        scaler_mean=np.zeros(3),
        scaler_scale=np.ones(3),
        coef=np.array([10.0, 0.0, 0.0]),
        intercept=-5.0,
        threshold=threshold,
    )


def test_probability_monotonic_in_top1():
    m = _identity_model()
    low = m.purebred_probability([0.3, 0.2, 0.1])
    high = m.purebred_probability([0.9, 0.05, 0.02])
    assert 0.0 <= low <= 1.0 and 0.0 <= high <= 1.0
    assert high > low


def test_estimate_requires_both_lr_and_threshold():
    m = _identity_model(threshold=0.60)
    # top-1 above threshold and LR says purebred
    est = m.estimate([0.95, 0.02, 0.01])
    assert est.is_purebred is True
    assert est.label == "Purebred"

    # top-1 below threshold -> not purebred even if LR prob is high
    est2 = m.estimate([0.58, 0.3, 0.1])
    assert est2.is_purebred is False
    assert est2.label == "Likely Mixed Breed"


def test_short_vector_is_padded():
    m = _identity_model()
    # Should not raise on fewer than 3 confidences.
    p = m.purebred_probability([0.8])
    assert 0.0 <= p <= 1.0


def test_loads_real_exported_params():
    """The committed dog/cat params load and produce sane probabilities."""
    from pathlib import Path

    from app.config import get_settings

    settings = get_settings()
    for species in ("dog", "cat"):
        path = Path(settings.models_dir) / species / "purebred_lr.json"
        assert path.exists(), f"run scripts/train_purebred_lr.py to create {path}"
        m = PurebredModel.from_json(path, settings.purebred_threshold)
        # A very confident top-1 should read as purebred.
        est = m.estimate([0.98, 0.01, 0.005])
        assert est.is_purebred is True
        # A flat, low-confidence distribution should not.
        est2 = m.estimate([0.2, 0.18, 0.15])
        assert est2.is_purebred is False
