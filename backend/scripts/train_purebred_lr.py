"""Train the Stage-2 purebred-vs-mixed logistic regression and export its params.

Faithfully reproduces the team's Step5 notebook, then exports the fitted
StandardScaler + LogisticRegression parameters to
``backend/models/<species>/purebred_lr.json`` so the backend can apply the exact
same logistic math in pure numpy at request time (no sklearn/pickle at runtime).

Inputs (download from Drive into backend/ml_artifacts/ — see scripts/download_models.sh):
  dog: dog_test_confidence_scores.npy
  cat: test_confidence_scores.npy

Usage:
  python -m scripts.train_purebred_lr            # from the backend/ directory
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import sklearn
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

BACKEND_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS = BACKEND_DIR / "ml_artifacts"
MODELS = BACKEND_DIR / "models"

PUREBRED_THRESHOLD = 0.60  # matches the notebook's top-1 cutoff

# species -> confidence-scores filename in ml_artifacts/
SOURCES = {
    "dog": "dog_test_confidence_scores.npy",
    "cat": "test_confidence_scores.npy",
}


def _sigmoid(z: np.ndarray) -> np.ndarray:
    return 1.0 / (1.0 + np.exp(-z))


def train_one(species: str, npy_name: str) -> dict:
    preds = np.load(ARTIFACTS / npy_name)
    # Top-3 confidence scores, descending — exactly the notebook's feature set.
    sorted_p = np.sort(preds, axis=1)[:, ::-1]
    X = sorted_p[:, :3]
    y = (X[:, 0] >= PUREBRED_THRESHOLD).astype(int)

    print(f"\n[{species}] samples={len(y)}  purebred={y.sum()} ({y.mean():.1%})  "
          f"mixed={(1 - y).sum()} ({(1 - y).mean():.1%})")

    if len(np.unique(y)) < 2:
        raise SystemExit(
            f"[{species}] proxy labels are single-class at threshold "
            f"{PUREBRED_THRESHOLD}; cannot train a logistic regression."
        )

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    lr = LogisticRegression(random_state=42, max_iter=500)
    lr.fit(X_train_s, y_train)

    train_acc = lr.score(X_train_s, y_train)
    test_acc = lr.score(X_test_s, y_test)
    print(f"[{species}] train_acc={train_acc:.3f}  test_acc={test_acc:.3f}")

    coef = lr.coef_[0]
    intercept = float(lr.intercept_[0])

    # Verify our pure-numpy logistic (which scales internally from raw features)
    # matches sklearn's predict_proba on the already-scaled test set.
    x_scaled = (X_test - scaler.mean_) / scaler.scale_
    ours = _sigmoid(x_scaled @ coef + intercept)
    theirs = lr.predict_proba(X_test_s)[:, 1]
    max_diff = float(np.max(np.abs(ours - theirs)))
    print(f"[{species}] max |numpy - sklearn| predict_proba diff = {max_diff:.2e}")
    # Tolerance covers float32-input rounding; anything under this is numerically
    # identical for a probability.
    assert max_diff < 1e-5, "numpy logistic diverged from sklearn — check export"

    return {
        "feature": "top3_sorted_confidence_desc",
        "scaler_mean": scaler.mean_.tolist(),
        "scaler_scale": scaler.scale_.tolist(),
        "coef": coef.tolist(),
        "intercept": intercept,
        "threshold": PUREBRED_THRESHOLD,
        "meta": {
            "n_samples": int(len(y)),
            "purebred_fraction": float(y.mean()),
            "train_accuracy": float(train_acc),
            "test_accuracy": float(test_acc),
            "sklearn_version": sklearn.__version__,
            "note": (
                "Proxy label = (top-1 confidence >= 0.60). Prototype heuristic "
                "from the Step5 notebook; treat purebred estimate as soft."
            ),
        },
    }


def main() -> None:
    for species, npy_name in SOURCES.items():
        params = train_one(species, npy_name)
        out = MODELS / species / "purebred_lr.json"
        out.write_text(json.dumps(params, indent=2))
        print(f"[{species}] wrote {out}")


if __name__ == "__main__":
    main()
