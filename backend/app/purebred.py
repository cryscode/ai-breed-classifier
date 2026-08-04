"""Stage-2 purebred-vs-mixed estimator.

The team's Step5 notebook trains a scikit-learn ``LogisticRegression`` on the
top-3 CNN confidence scores (standard-scaled) but never serialized it.
``scripts/train_purebred_lr.py`` reproduces that training exactly and exports the
fitted parameters (scaler mean/scale + LR coef/intercept) to a small JSON file
per model. Here we apply the identical logistic math in pure numpy — numerically
equivalent to sklearn's ``predict_proba`` while avoiding pickle/version
fragility and keeping scikit-learn out of the runtime dependency set.

See the ``stage2-lr-purebred`` project note for the full rationale.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np

from .schemas import PurebredEstimate


class PurebredModel:
    def __init__(
        self,
        scaler_mean: np.ndarray,
        scaler_scale: np.ndarray,
        coef: np.ndarray,
        intercept: float,
        threshold: float,
    ) -> None:
        self._mean = scaler_mean
        self._scale = scaler_scale
        self._coef = coef
        self._intercept = intercept
        self.threshold = threshold

    @classmethod
    def from_json(cls, path: Path, default_threshold: float) -> "PurebredModel":
        params = json.loads(Path(path).read_text())
        return cls(
            scaler_mean=np.asarray(params["scaler_mean"], dtype=np.float64),
            scaler_scale=np.asarray(params["scaler_scale"], dtype=np.float64),
            coef=np.asarray(params["coef"], dtype=np.float64),
            intercept=float(params["intercept"]),
            threshold=float(params.get("threshold", default_threshold)),
        )

    def purebred_probability(self, top3_sorted: list[float]) -> float:
        """P(purebred) from the top-3 confidence scores (descending order)."""
        x = np.asarray(top3_sorted[:3], dtype=np.float64)
        if x.shape[0] < 3:  # pad short vectors (defensive; models always give >=3)
            x = np.pad(x, (0, 3 - x.shape[0]))
        x_scaled = (x - self._mean) / self._scale
        z = float(np.dot(self._coef, x_scaled) + self._intercept)
        return 1.0 / (1.0 + np.exp(-z))

    def estimate(self, sorted_confidences: list[float]) -> PurebredEstimate:
        """Combine the LR probability with the top-1 confidence gate.

        Mirrors the notebook's ``integrate_pipeline_output``:
        ``is_purebred = (lr predicts purebred) AND (top-1 >= threshold)``.
        """
        top3 = sorted_confidences[:3]
        prob = self.purebred_probability(top3)
        top1 = sorted_confidences[0] if sorted_confidences else 0.0
        is_purebred = bool(prob >= 0.5 and top1 >= self.threshold)
        return PurebredEstimate(
            label="Purebred" if is_purebred else "Likely Mixed Breed",
            is_purebred=is_purebred,
            confidence=round(prob, 4),
        )
