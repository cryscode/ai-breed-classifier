"""Health-info + breed-list + service-health endpoints."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from ..deps import get_registry
from ..model_registry import ModelRegistry
from ..naming import to_display_name
from ..schemas import HealthProfile, Species

router = APIRouter(prefix="/api", tags=["health-info"])

_VALID_SPECIES = ("dog", "cat")


@router.get("/breeds/{species}")
def list_breeds(species: str, registry: ModelRegistry = Depends(get_registry)) -> dict:
    """All class labels for a species (handy for the frontend / history re-lookups)."""
    species = species.lower()
    if species not in _VALID_SPECIES:
        raise HTTPException(status_code=404, detail="Unknown species.")
    labels = registry.labels(species)  # type: ignore[arg-type]
    return {
        "species": species,
        "count": len(labels),
        "breeds": [{"breed": b, "display_name": to_display_name(b)} for b in labels],
    }


@router.get("/health-info/{species}/{breed}", response_model=HealthProfile)
def health_info(
    species: str, breed: str, registry: ModelRegistry = Depends(get_registry)
) -> HealthProfile:
    species = species.lower()
    if species not in _VALID_SPECIES:
        raise HTTPException(status_code=404, detail="Unknown species.")
    return registry.health.get(species, breed.lower())  # type: ignore[arg-type]
