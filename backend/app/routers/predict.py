"""POST /api/predict — the core breed-classification endpoint."""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from ..config import get_settings
from ..deps import get_registry
from ..inference import run_prediction
from ..model_registry import ModelRegistry
from ..schemas import PredictResponse, Species

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["predict"])

# Species handling: we ask the user to pick "dog" or "cat" up front and route to
# the matching model, rather than running both models and comparing confidences.
# Rationale — there is no "is this a dog/cat" gate, and the two softmaxes aren't
# directly comparable (different class counts/calibration), so an automatic
# species guess would silently misroute off-topic images. Asking is simpler and
# more honest about the pipeline's limits; low_confidence still flags bad uploads.
_VALID_SPECIES = ("dog", "cat")


@router.post(
    "/predict",
    response_model=PredictResponse,
    responses={400: {"description": "Bad image"}, 413: {"description": "File too large"}},
)
async def predict(
    image: UploadFile = File(...),
    species: str = Form(...),
    registry: ModelRegistry = Depends(get_registry),
) -> PredictResponse:
    settings = get_settings()

    species = species.strip().lower()
    if species not in _VALID_SPECIES:
        raise HTTPException(status_code=400, detail="species must be 'dog' or 'cat'.")

    if image.content_type not in settings.allowed_content_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{image.content_type}'. "
            "Please upload a JPEG, PNG, or WebP image.",
        )

    contents = await image.read()
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(contents) > settings.max_upload_bytes:
        max_mb = settings.max_upload_bytes // (1024 * 1024)
        raise HTTPException(
            status_code=413, detail=f"Image is too large. Maximum size is {max_mb} MB."
        )

    try:
        return run_prediction(registry, species, contents)  # type: ignore[arg-type]
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001 - surface as a clean 400 for the client
        # Most commonly a corrupt/undecodable image; don't leak internals.
        logger.warning("Prediction failed for %s upload: %s", species, exc)
        raise HTTPException(
            status_code=400,
            detail="Could not read that image. Please try a different photo.",
        ) from exc
