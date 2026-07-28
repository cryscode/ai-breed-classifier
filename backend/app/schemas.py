"""Pydantic request/response models — the public API contract."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

Species = Literal["dog", "cat"]


class BreedPrediction(BaseModel):
    breed: str = Field(..., description="Model class label, e.g. 'golden_retriever'")
    display_name: str = Field(..., description="Human-readable name, e.g. 'Golden Retriever'")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Softmax probability (0-1)")


class PurebredEstimate(BaseModel):
    label: str = Field(..., description="'Purebred' or 'Likely Mixed Breed'")
    is_purebred: bool
    confidence: float = Field(
        ..., ge=0.0, le=1.0,
        description="Estimated probability the pet is purebred (Stage-2 logistic regression)",
    )


class BreedFacts(BaseModel):
    """Factual breed attributes sourced from data/sources/dog_breeds.csv."""

    origin: str | None = None
    size: str | None = None
    lifespan: str | None = None
    temperament: str | None = None
    coat: str | None = None
    eye_color: str | None = None


class HealthProfile(BaseModel):
    breed: str
    display_name: str
    conditions: list[str] = Field(default_factory=list, description="Common genetic/hereditary conditions")
    screenings: list[str] = Field(default_factory=list, description="Recommended health screenings")
    care: list[str] = Field(default_factory=list, description="General care considerations")
    breed_facts: BreedFacts | None = Field(
        None, description="Factual breed attributes (dogs, from the source CSV)",
    )
    needs_review: bool = Field(
        False, description="True when this entry is a conservative placeholder, not curated specifics",
    )
    disclaimer: str


class PredictResponse(BaseModel):
    species: Species
    predictions: list[BreedPrediction] = Field(..., description="Top-3, highest confidence first")
    top_confidence: float = Field(..., ge=0.0, le=1.0)
    low_confidence: bool = Field(
        ..., description="True when top-1 confidence is below the uncertainty threshold",
    )
    purebred_estimate: PurebredEstimate
    health: list[HealthProfile] = Field(
        default_factory=list,
        description="Health profiles for the reported breed(s): top-1 if purebred, else top-3",
    )
    disclaimer: str


class ErrorResponse(BaseModel):
    detail: str
