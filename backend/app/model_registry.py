"""Loads and holds the ML assets (CNNs, labels, Stage-2 params, health data).

This is the ONLY module that imports TensorFlow. Everything downstream works
against ``ModelRegistry.predict_proba`` / label lookups, so tests can swap in a
fake registry without TensorFlow or the ~92MB model files.
"""
from __future__ import annotations

import io
import json
import logging
from pathlib import Path
from typing import Any

import numpy as np

from .config import Settings
from .health_data import HealthDataStore
from .naming import to_display_name
from .purebred import PurebredModel
from .schemas import HealthProfile, PurebredEstimate, Species

logger = logging.getLogger(__name__)

IMG_SIZE = 224
_SPECIES: tuple[Species, ...] = ("dog", "cat")


class ModelRegistry:
    def __init__(
        self,
        settings: Settings,
        labels: dict[str, list[str]],
        purebred: dict[str, PurebredModel],
        health: HealthDataStore,
    ) -> None:
        self.settings = settings
        self._labels = labels
        self._purebred = purebred
        self.health = health
        self._models: dict[str, Any] = {}  # species -> loaded keras model (lazy)
        self._preprocess = None  # efficientnet_v2.preprocess_input (lazy)

    # ------------------------------------------------------------------ loading
    @classmethod
    def load(cls, settings: Settings) -> "ModelRegistry":
        """Load lightweight assets (labels, Stage-2 params, health data).

        Keras models are loaded lazily on first use (or eagerly via ``warm_up``)
        so importing/constructing the registry stays cheap.
        """
        labels: dict[str, list[str]] = {}
        purebred: dict[str, PurebredModel] = {}
        for sp in _SPECIES:
            model_dir = settings.models_dir / sp
            labels[sp] = json.loads((model_dir / "labels.json").read_text())

            lr_path = model_dir / "purebred_lr.json"
            if lr_path.exists():
                purebred[sp] = PurebredModel.from_json(lr_path, settings.purebred_threshold)
            else:
                logger.warning(
                    "Stage-2 params missing for %s (%s). Run scripts/train_purebred_lr.py. "
                    "Purebred estimates will use a confidence-only fallback.",
                    sp, lr_path,
                )
                purebred[sp] = _FallbackPurebred(settings.purebred_threshold)

        health = HealthDataStore.load(settings.health_data_dir)
        return cls(settings=settings, labels=labels, purebred=purebred, health=health)

    def warm_up(self) -> None:
        """Eagerly load both CNNs (call at startup so the first request is fast)."""
        for sp in _SPECIES:
            self._get_model(sp)

    def _get_model(self, species: Species):
        if species not in self._models:
            import tensorflow as tf  # local import: keep TF out of module import time

            path = (
                self.settings.dog_model_path
                if species == "dog"
                else self.settings.cat_model_path
            )
            logger.info("Loading %s model from %s ...", species, path)
            self._models[species] = tf.keras.models.load_model(path, compile=False)
            logger.info("Loaded %s model.", species)
        return self._models[species]

    def _get_preprocess(self):
        if self._preprocess is None:
            from tensorflow.keras.applications.efficientnet_v2 import preprocess_input
            self._preprocess = preprocess_input
        return self._preprocess

    # --------------------------------------------------------------- inference
    def preprocess(self, image_bytes: bytes) -> np.ndarray:
        """Bytes -> (1, 224, 224, 3) float array, matching the training pipeline.

        Mirrors the notebooks exactly: load as RGB, resize to 224x224, keep raw
        [0,255] pixels, then apply EfficientNetV2's ``preprocess_input`` (a no-op
        in current Keras — normalization is baked into the model). Do NOT also
        rescale by 1/255; double-normalizing tanks accuracy to near-random.
        """
        import tensorflow as tf

        img = tf.keras.utils.load_img(
            io.BytesIO(image_bytes), target_size=(IMG_SIZE, IMG_SIZE)
        )
        arr = tf.keras.utils.img_to_array(img)
        arr = self._get_preprocess()(arr)
        return np.expand_dims(arr, axis=0)

    def predict_proba(self, species: Species, image_bytes: bytes) -> np.ndarray:
        """Run the CNN and return a 1-D softmax probability vector."""
        model = self._get_model(species)
        batch = self.preprocess(image_bytes)
        preds = model.predict(batch, verbose=0)
        return np.asarray(preds[0], dtype=np.float64)

    # --------------------------------------------------------------- accessors
    def labels(self, species: Species) -> list[str]:
        return self._labels[species]

    def purebred_estimate(
        self, species: Species, sorted_confidences: list[float]
    ) -> PurebredEstimate:
        return self._purebred[species].estimate(sorted_confidences)

    def health_profiles(self, species: Species, breeds: list[str]) -> list[HealthProfile]:
        return self.health.profiles_for(species, breeds)


class _FallbackPurebred:
    """Used only if Stage-2 params were never generated. Confidence-only heuristic."""

    def __init__(self, threshold: float) -> None:
        self.threshold = threshold

    def estimate(self, sorted_confidences: list[float]) -> PurebredEstimate:
        top1 = sorted_confidences[0] if sorted_confidences else 0.0
        is_purebred = bool(top1 >= self.threshold)
        return PurebredEstimate(
            label="Purebred" if is_purebred else "Likely Mixed Breed",
            is_purebred=is_purebred,
            confidence=round(float(top1), 4),
        )


# Re-export for callers that only need naming
__all__ = ["ModelRegistry", "to_display_name"]
