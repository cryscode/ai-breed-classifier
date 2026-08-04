"""Prediction orchestration: CNN -> top-3 -> Stage-2 purebred -> health profiles.

Framework-free (no TensorFlow import) so it can be unit-tested against a fake
registry. Mirrors the notebook's ``integrate_pipeline_output``.
"""
from __future__ import annotations

import numpy as np

from .health_data import DISCLAIMER
from .model_registry import ModelRegistry
from .naming import to_display_name
from .schemas import BreedPrediction, PredictResponse, Species

TOP_K = 3


def run_prediction(
    registry: ModelRegistry,
    species: Species,
    image_bytes: bytes,
) -> PredictResponse:
    probs = registry.predict_proba(species, image_bytes)
    labels = registry.labels(species)

    # Top-K indices, highest first.
    top_idx = np.argsort(probs)[-TOP_K:][::-1]
    predictions = [
        BreedPrediction(
            breed=labels[i],
            display_name=to_display_name(labels[i]),
            confidence=round(float(probs[i]), 4),
        )
        for i in top_idx
    ]

    top_confidence = predictions[0].confidence
    low_confidence = top_confidence < registry.settings.low_confidence_threshold

    # Stage-2 works on the full sorted confidence vector (top-3 used internally).
    sorted_confs = np.sort(probs)[::-1].tolist()
    purebred = registry.purebred_estimate(species, sorted_confs)

    # Report health for top-1 if purebred, else the top-3 candidates (matches the
    # notebook). Skip health entirely on low-confidence results — we don't want to
    # attach breed health info to a prediction we don't trust.
    if low_confidence:
        reported_breeds: list[str] = []
    elif purebred.is_purebred:
        reported_breeds = [predictions[0].breed]
    else:
        reported_breeds = [p.breed for p in predictions]

    health = registry.health_profiles(species, reported_breeds)

    return PredictResponse(
        species=species,
        predictions=predictions,
        top_confidence=top_confidence,
        low_confidence=low_confidence,
        purebred_estimate=purebred,
        health=health,
        disclaimer=DISCLAIMER,
    )
